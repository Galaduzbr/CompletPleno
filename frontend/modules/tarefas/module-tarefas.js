// Arquivo: frontend/modules/tarefas/module-tarefas.js
// (CORRIGIDO - Conserta o conflito 'hidden' vs 'is-open')

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Constantes e API ---
    const API_URL = 'http://127.0.0.1:8000'; 
    const ENDPOINT = '/api/tarefas/'; 
    
    const ALARM_CHECK_INTERVAL = 30000; 
    let triggeredAlarms = new Set(); 
    // O caminho do alarme (T97) está correto
    let alarmAudio = new Audio('../assets/alarme.mp3'); 

    // --- Seletores (Corretos) ---
    const colunas = {
        "A Fazer": document.getElementById('col-a-fazer'),
        "Em Progresso": document.getElementById('col-em-progresso'),
        "Concluído": document.getElementById('col-concluido')
    };
    const colunasDropzone = document.querySelectorAll('.kanban-tasks');
    const addTarefaBtn = document.getElementById('add-tarefa-btn');
    const tarefaModal = document.getElementById('tarefa-modal');
    const tarefaForm = document.getElementById('tarefa-form');
    const cancelTarefaBtn = document.getElementById('cancel-tarefa-btn');
    const modalTitle = document.getElementById('modal-title');
    
    let currentEditId = null;

    // --- Funções Auxiliares (Autenticação e Toast) ---
    function getAuthHeaders() {
        const token = window.parent.localStorage.getItem('accessToken'); 
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json' 
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    function showToast(message, type = 'info') { 
        if (window.parent?.showToast) {
            window.parent.showToast(message, type);
        }
    }

    // --- INÍCIO DA CORREÇÃO (O Botão Morto) ---
    function openModal(tarefa = null) {
        if (!tarefaModal || !tarefaForm) {
            console.error("HTML do Modal (tarefa-modal ou tarefa-form) não encontrado!");
            showToast("Erro: HTML do Modal de Tarefas está quebrado.", "error");
            return;
        }
        
        tarefaForm.reset();
        if (tarefa) {
            // (Lógica de edição - T97)
            modalTitle.textContent = 'Editar Tarefa';
            currentEditId = tarefa.id;
            // ... (preenchimento do formulário) ...
            tarefaForm.querySelector('[name="id"]').value = tarefa.id;
            tarefaForm.querySelector('[name="titulo"]').value = tarefa.titulo;
            tarefaForm.querySelector('[name="descricao"]').value = tarefa.descricao || '';
            tarefaForm.querySelector('[name="status"]').value = tarefa.status;
            if (tarefa.data_alarme) {
                 const dataAlarme = new Date(tarefa.data_alarme);
                 dataAlarme.setMinutes(dataAlarme.getMinutes() - dataAlarme.getTimezoneOffset());
                 tarefaForm.querySelector('[name="data_alarme"]').value = dataAlarme.toISOString().slice(0, 16);
            }
        } else {
            modalTitle.textContent = 'Nova Tarefa';
            currentEditId = null;
            tarefaForm.querySelector('[name="status"]').value = "A Fazer";
        }
        
        // A CAGADA ESTAVA AQUI: O CSS (T57) usa 'is-open'
        // E o HTML (T97) usa 'hidden' (Tailwind)
        // Precisamos REMOVER 'hidden' e ADICIONAR 'is-open'
        tarefaModal.classList.remove('hidden'); // <-- CORREÇÃO
        tarefaModal.classList.add('is-open'); // <-- CORREÇÃO
    }

    function closeModal() {
        // A CAGADA ESTAVA AQUI: (Faz o reverso)
        if(tarefaModal) {
            tarefaModal.classList.remove('is-open'); // <-- CORREÇÃO
            tarefaModal.classList.add('hidden'); // <-- CORREÇÃO
        }
    }
    // --- FIM DA CORREÇÃO ---

    // --- Lógica Principal do Kanban ---
    async function fetchAndDisplayTarefas() {
        if (!Object.values(colunas).every(col => col)) { return; }
        Object.values(colunas).forEach(col => col.innerHTML = ''); 

        try {
            const response = await fetch(`${API_URL}${ENDPOINT}`, { headers: getAuthHeaders() });
            if (!response.ok) throw new Error(`Falha ao buscar tarefas (Status: ${response.status})`);
            
            const tarefas = await response.json();
            
            if (tarefas.length === 0) {
                colunas["A Fazer"].innerHTML = '<p class="text-slate-400 text-sm">Nenhuma tarefa. Clique em "Nova Tarefa" para começar.</p>';
            }

            tarefas.forEach(tarefa => {
                const cartao = createTarefaCard(tarefa);
                const colunaDestino = colunas[tarefa.status];
                if (colunaDestino) {
                    colunaDestino.appendChild(cartao);
                }
            });

        } catch (error) {
            console.error("Erro ao buscar tarefas:", error);
            showToast(error.message, 'error');
            if (colunas["A Fazer"]) {
                colunas["A Fazer"].innerHTML = `<p class="text-red-400">${error.message}</p>`;
            }
        }
    }

    function createTarefaCard(tarefa) {
        const card = document.createElement('div');
        card.className = 'kanban-card';
        card.setAttribute('draggable', true);
        card.dataset.tarefaId = tarefa.id;

        card.innerHTML = `
            <h4>${tarefa.titulo}</h4>
            <p>${tarefa.descricao || ''}</p>
        `;

        if (tarefa.data_alarme) {
            const dataAlarme = new Date(tarefa.data_alarme).toLocaleString('pt-BR', {
                day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
            });
            const alarmeDiv = document.createElement('div');
            alarmeDiv.className = 'alarme';
            alarmeDiv.innerHTML = `<i class="fas fa-clock"></i> ${dataAlarme}`;
            
            if (new Date(tarefa.data_alarme) < new Date() && tarefa.status !== "Concluído") {
                alarmeDiv.classList.add('text-red-400', 'font-bold');
            }
            card.appendChild(alarmeDiv);
        }
        
        card.addEventListener('dragstart', handleDragStart);
        card.addEventListener('click', () => openModal(tarefa));
        
        return card;
    }

    // --- Lógica de Salvar (Formulário) ---
    async function handleFormSubmit(event) {
        event.preventDefault();
        
        if (!tarefaForm) { return; }
        const formData = new FormData(tarefaForm);
        
        const dataAlarmeLocal = formData.get('data_alarme');
        let dataAlarmeUTC = null;
        if (dataAlarmeLocal) {
            dataAlarmeUTC = new Date(dataAlarmeLocal).toISOString();
        }

        const tarefaPayload = {
            titulo: formData.get('titulo'),
            descricao: formData.get('descricao'),
            status: formData.get('status') || 'A Fazer',
            data_alarme: dataAlarmeUTC,
        };

        const isEditing = !!currentEditId;
        
        if (isEditing) {
            showToast("Modo de edição (PUT) ainda não implementado no backend.", "info");
            closeModal();
            return; 
        }

        try {
            const response = await fetch(`${API_URL}${ENDPOINT}`, { 
                method: 'POST', 
                headers: getAuthHeaders(),
                body: JSON.stringify(tarefaPayload) 
            });
            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.detail || "Falha ao criar tarefa.");
            }
            
            showToast('Tarefa criada!', 'success');
            closeModal();
            fetchAndDisplayTarefas(); // Atualiza o quadro
        } catch (error) {
            showToast(error.message, 'error');
        }
    }

    // --- Lógica de Drag-and-Drop (Arrastar e Soltar) ---
    function handleDragStart(e) { e.dataTransfer.setData('text/plain', e.target.dataset.tarefaId); }
    function handleDragOver(e) { e.preventDefault(); }
    async function handleDrop(e) {
        e.preventDefault();
        const tarefaId = e.dataTransfer.getData('text/plain');
        const cardElement = document.querySelector(`[data-tarefa-id="${tarefaId}"]`);
        const colunaDestino = e.currentTarget;
        const novoStatus = colunaDestino.dataset.status;

        if (cardElement && colunaDestino) {
            colunaDestino.appendChild(cardElement);
        }
        
         try {
            const url = `${API_URL}${ENDPOINT}${tarefaId}/status`;
            const response = await fetch(url, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status: novoStatus })
            });
            if (!response.ok) {
                 fetchAndDisplayTarefas(); 
                 throw new Error("Falha ao salvar o novo status.");
            }
            showToast(`Tarefa movida para "${novoStatus}"!`, 'success');

        } catch (error) {
            showToast(error.message, 'error');
            fetchAndDisplayTarefas(); 
        }
    }
    
    async function checkAlarms() {
        console.log("Verificando alarmes...");
        try {
            const response = await fetch(`${API_URL}${ENDPOINT}`, { headers: getAuthHeaders() });
            if (!response.ok) return; // Falha silenciosa
            
            const tarefas = await response.json();
            const agora = new Date();

            tarefas.forEach(tarefa => {
                if (!tarefa.data_alarme) return;
                const dataAlarme = new Date(tarefa.data_alarme);
                
                if (dataAlarme < agora && tarefa.status !== "Concluído") {
                    if (!triggeredAlarms.has(tarefa.id)) {
                        console.log(`ALARME DISPARADO: ${tarefa.titulo}`);
                        showToast(`Alarme de Tarefa: ${tarefa.titulo}`, 'warning');
                        
                        try {
                            alarmAudio.play().catch(e => console.warn("Interação do usuário necessária para tocar o alarme.", e));
                        } catch (audioError) {
                            console.warn("Não foi possível tocar o som do alarme:", audioError);
                        }
                        
                        triggeredAlarms.add(tarefa.id); 
                        fetchAndDisplayTarefas(); 
                    }
                }
                
                if (tarefa.status === "Concluído" && triggeredAlarms.has(tarefa.id)) {
                    triggeredAlarms.delete(tarefa.id);
                }
            });
            
        } catch (error) {
            console.error("Erro ao verificar alarmes:", error);
        }
    }

    // --- Anexação de Event Listeners ---
    if (addTarefaBtn) {
        addTarefaBtn.addEventListener('click', () => openModal());
    } else {
        console.error("Botão 'Nova Tarefa' (add-tarefa-btn) não encontrado!");
    }
    
    if (cancelTarefaBtn) cancelTarefaBtn.addEventListener('click', closeModal);
    if (tarefaForm) tarefaForm.addEventListener('submit', handleFormSubmit);

    if (colunasDropzone) {
        colunasDropzone.forEach(coluna => {
            coluna.addEventListener('dragover', handleDragOver);
            coluna.addEventListener('drop', handleDrop);
        });
    }

    // --- Carregamento Inicial ---
    fetchAndDisplayTarefas();
    
    setTimeout(checkAlarms, 5000); 
    setInterval(checkAlarms, ALARM_CHECK_INTERVAL);
});
