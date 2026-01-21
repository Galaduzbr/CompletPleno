// --- module.js (Versão Específica para RH, com depuração CORRIGIDA) ---

// Função de utilidade para enviar erros para a janela PAI (index.html)
function reportError(error, context) {
    const errorMessage = `Erro no Módulo RH (${context}): ${error.message}`;
    console.error(`[IFRAME RH ERROR] ${context}:`, error); // Log no console do iframe
    
    // Envia o erro para a janela principal para virar um toast
    window.parent.postMessage({
        type: 'showToast',
        message: errorMessage,
        toastType: 'error'
    }, '*');
}

try { // Bloco TRY principal para pegar erros antes do DOM
    
    const API_URL = 'http://127.0.0.1:8000';
    
    // Configuração HARDCODED específica para o módulo RH
    const config = {
        endpoint: '/rh/colaboradores',
        itemName: 'Colaborador',
        formFields: [
            'nome_completo', 'cargo', 'departamento', 
            'data_admissao', 'salario_bruto', 
            'desconto_vt', 'desconto_vr', 'outros_descontos',
            'turno' // Campo 'turno'
        ]
    };
    
    console.log("[module.js] Configuração 'rh' hardcoded carregada.");

    // --- INÍCIO DO 'DOMContentLoaded' ---
    document.addEventListener('DOMContentLoaded', () => {
        console.log("[module.js] DOM Carregado. Iniciando script...");
        
        try { // Bloco TRY secundário (dentro do DOMContentLoaded)
            
            // --- Seletores ---
            console.log("[module.js] Procurando seletores...");
            // **** CORREÇÃO AQUI ****
            const itemListBody = document.getElementById('item-list-body'); 
            const itemModal = document.getElementById('item-modal');
            const holeriteModal = document.getElementById('holerite-modal');
            const itemForm = document.getElementById('item-form');
            const modalTitle = document.getElementById('modal-title');
            const addBtn = document.getElementById('add-btn');
            const cancelBtn = document.getElementById('cancel-btn'); // ID que corrigimos no HTML
            const modalCloseBtn = document.getElementById('modal-close-btn'); // Fechar no 'X' (se existir)
            const holeriteModalBody = document.getElementById('holerite-modal-body');
            const holeriteCloseBtn = document.getElementById('holerite-close-btn'); // ID que corrigimos no HTML

            // Logs de verificação de seletores
            // **** CORREÇÃO AQUI ****
            if (!itemListBody) console.error("[module.js] ERRO CRÍTICO: 'item-list-body' não encontrado!");
            if (!itemModal) console.error("[module.js] ERRO CRÍTICO: 'item-modal' não encontrado!");
            if (!holeriteModal) console.warn("[module.js] Aviso: 'holerite-modal' não encontrado.");
            if (!itemForm) console.error("[module.js] ERRO CRÍTICO: 'item-form' não encontrado!");
            if (!addBtn) console.error("[module.js] ERRO CRÍTICO: 'add-btn' NÃO encontrado.");
            if (!cancelBtn) console.warn("[module.js] Aviso: 'cancel-btn' não encontrado.");
            if (!holeriteCloseBtn) console.warn("[module.js] Aviso: 'holerite-close-btn' não encontrado.");


            // --- Funções de Utilidade (Modal/Toast) ---
            function openModal(modal) {
                if (!modal) {
                    const error = new Error("Elemento do modal não encontrado (é nulo).");
                    console.error("[module.js] Tentativa de ABRIR modal, mas o modal é nulo.", error);
                    reportError(error, "openModal");
                    return;
                }
                console.log("[module.js] Abrindo modal:", modal.id);
                modal.classList.add('is-open');
            }
            function closeModal(modal) {
                if (!modal) {
                    console.warn("[module.js] Tentativa de FECHAR modal, mas o modal é nulo.");
                    return; 
                }
                console.log("[module.js] Fechando modal:", modal.id);
                modal.classList.remove('is-open');
            }
            function showToast(message, type = 'info') {
                window.parent.postMessage({ type: 'showToast', message, toastType: type }, '*');
            }

            // --- Funções de Lógica ---

            async function fetchAndDisplayItems() {
                console.log("[module.js] fetchAndDisplayItems chamada...");
                if (!itemListBody) return;
                itemListBody.innerHTML = '<tr><td colspan="5" class="text-center p-4 text-slate-400">Carregando...</td></tr>';
                
                try {
                    const response = await fetch(`${API_URL}${config.endpoint}/`, { headers: { 'Accept': 'application/json' } });
                    if (!response.ok) throw new Error(`Falha ao buscar dados (status ${response.status})`);
                    const items = await response.json();
                    
                    itemListBody.innerHTML = '';
                    if (items.length === 0) {
                        itemListBody.innerHTML = '<tr><td colspan="5" class="text-center p-4 text-slate-400">Nenhum colaborador encontrado.</td></tr>';
                        return;
                    }
                    
                    items.forEach(item => {
                        const tr = document.createElement('tr');
                        tr.dataset.itemId = item.id;
                        tr.className = "border-b border-slate-700";
                        tr.innerHTML = `
                            <td class="p-4">${item.nome_completo || ''}</td>
                            <td class="p-4">${item.cargo || ''}</td>
                            <td class="p-4">${item.departamento || ''}</td>
                            <td class="p-4">R$ ${Number(item.salario_bruto || 0).toFixed(2).replace('.', ',')}</td>
                            <td class="p-4 text-center space-x-2">
                                <button data-action="holerite" class="action-btn text-blue-400 hover:text-blue-300" title="Gerar Holerite"><i class="fas fa-receipt"></i></button>
                                <button data-action="edit" class="action-btn text-yellow-400 hover:text-yellow-300" title="Editar"><i class="fas fa-edit"></i></button>
                                <button data-action="delete" class="action-btn text-red-500 hover:text-red-400" title="Excluir"><i class="fas fa-trash"></i></button>
                            </td>
                        `;
                        itemListBody.appendChild(tr);
                    });
                } catch (error) {
                    reportError(error, 'fetchAndDisplayItems');
                    itemListBody.innerHTML = `<tr><td colspan="5" class="text-center p-4 text-red-400">Erro ao carregar colaboradores.</td></tr>`;
                }
            }

            async function handleGenerateHolerite(itemId) {
                console.log("[module.js] handleGenerateHolerite chamada para ID:", itemId);
                if (!holeriteModal || !holeriteModalBody) {
                    reportError(new Error("Modal de Holerite não encontrado."), "handleGenerateHolerite");
                    return;
                }

                holeriteModalBody.innerHTML = '<p class="text-center text-slate-400">Calculando...</p>';
                openModal(holeriteModal);

                try {
                    const response = await fetch(`${API_URL}${config.endpoint}/${itemId}/calcular-holerite`, { 
                        method: 'POST',
                        headers: { 'Accept': 'application/json' }
                    });
                    
                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.detail || `Falha ao calcular (status ${response.status})`);
                    }
                    
                    const data = await response.json();

                    holeriteModalBody.innerHTML = `
                        <div class="grid grid-cols-2 gap-x-6 gap-y-1">
                            <p class="text-slate-400 text-right">Nome:</p> <p class="font-medium">${data.nome_completo || 'N/A'}</p>
                            <p class="text-slate-400 text-right">Cargo:</p> <p>${data.cargo || 'N/A'}</p>
                        </div>
                        <hr class="border-slate-700 my-3">
                        <div class="grid grid-cols-2 gap-x-6 gap-y-1">
                            <p class="font-semibold text-green-400">Proventos:</p><div></div>
                            <p class="text-slate-400 text-right">Salário Bruto:</p>
                            <p class="text-green-400 font-bold text-right">R$ ${Number(data.salario_bruto || 0).toFixed(2).replace('.', ',')}</p>
                            <p class="text-slate-400 text-right">Adicional Noturno:</p>
                            <p class="text-green-400 font-bold text-right">R$ ${Number(data.adicional_noturno || 0).toFixed(2).replace('.', ',')}</p>

                            <p class="font-semibold text-red-400 col-span-2 mt-2">Descontos:</p>
                            <p class="text-slate-400 text-right">INSS:</p>
                            <p class="text-red-400 text-right">R$ ${Number(data.desconto_inss || 0).toFixed(2).replace('.', ',')}</p>
                            <p class="text-slate-400 text-right">IRRF:</p>
                            <p class="text-red-400 text-right">R$ ${Number(data.desconto_irrf || 0).toFixed(2).replace('.', ',')}</p>
                            
                            <p class="font-semibold text-red-400 col-span-2 border-t border-slate-700 pt-2 mt-2">Total Descontos:</p>
                            <p class="text-red-400 font-bold col-span-2 text-right">R$ ${Number((data.desconto_inss || 0) + (data.desconto_irrf || 0)).toFixed(2).replace('.', ',')}</p>

                            <p class="font-semibold text-xl text-white col-span-2 border-t border-slate-600 pt-3 mt-3">Salário Líquido:</p>
                            <p class="font-bold text-2xl text-green-300 col-span-2 text-right">R$ ${Number(data.salario_liquido || 0).toFixed(2).replace('.', ',')}</p>
                        </div>`;
                } catch (error) {
                    reportError(error, 'handleGenerateHolerite');
                    holeriteModalBody.innerHTML = `<p class="text-center text-red-400">Erro ao calcular. ${error.message}</p>`;
                }
            }

            async function handleFormSubmit(e) {
                e.preventDefault();
                console.log("[module.js] handleFormSubmit chamada...");
                
                try {
                    const formData = new FormData(itemForm);
                    const data = Object.fromEntries(formData.entries());
                    const id = data.id;

                    // Limpa dados vazios que não são strings (como salário)
                    config.formFields.forEach(field => {
                        if (data[field] === '') data[field] = null;
                    });
                    
                    // Converte salário para float (removendo vírgula)
                    if (data.salario_bruto) {
                        data.salario_bruto = parseFloat(data.salario_bruto.replace(',', '.'));
                    }

                    const method = id ? 'PUT' : 'POST';
                    const endpoint = id ? `${API_URL}${config.endpoint}/${id}` : `${API_URL}${config.endpoint}/`;
                    
                    const response = await fetch(endpoint, {
                        method: method,
                        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    
                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.detail || `Falha ao salvar (status ${response.status})`);
                    }
                    
                    showToast(id ? 'Colaborador atualizado com sucesso!' : 'Colaborador criado com sucesso!', 'success');
                    closeModal(itemModal);
                    fetchAndDisplayItems();
                } catch (error) {
                    reportError(error, 'handleFormSubmit');
                }
            }
            
            async function handleEditAction(itemId) {
                console.log("[module.js] handleEditAction chamada para ID:", itemId);
                if (!itemForm || !itemModal) {
                    reportError(new Error("Formulário ou Modal não encontrado."), "handleEditAction");
                    return;
                }
                
                try {
                    const response = await fetch(`${API_URL}${config.endpoint}/${itemId}`, { headers: { 'Accept': 'application/json' } });
                    if (!response.ok) {
                        const errData = await response.json();
                        throw new Error(errData.detail || `Falha ao buscar dados para edição (status ${response.status}).`);
                    }
                    const item = await response.json();
                    
                    itemForm.reset();
                    // Preenche o ID oculto
                    const idInput = itemForm.querySelector('input[name="id"]');
                    if (idInput) idInput.value = item.id;
                    
                    config.formFields.forEach(field => {
                        const input = itemForm.querySelector(`[name="${field}"]`);
                        if (input) {
                            if (input.tagName === 'SELECT' && field === 'turno') {
                                input.value = item[field] || 'DIURNO';
                            } else if (input.type === 'date' && item[field]) {
                                input.value = item[field].split('T')[0];
                            } else if (field === 'salario_bruto' && item[field]) {
                                input.value = String(item[field]).replace('.', ','); // Converte para vírgula
                            }
                            else {
                                input.value = item[field] ?? '';
                            }
                        }
                    });
                    
                    if (modalTitle) modalTitle.textContent = `Editar ${config.itemName}`;
                    openModal(itemModal);
                    
                } catch (error) {
                    reportError(error, 'handleEditAction');
                }
            }
            
            async function handleDeleteAction(itemId) {
                console.log("[module.js] handleDeleteAction chamada para ID:", itemId);
                if (!confirm(`Tem certeza que deseja excluir o ${config.itemName} ID ${itemId}?`)) return;

                try {
                    const response = await fetch(`${API_URL}${config.endpoint}/${itemId}`, { method: 'DELETE' });
                    if (!response.ok) {
                         const errData = await response.json();
                        throw new Error(errData.detail || `Falha ao excluir (status ${response.status})`);
                    }
                    showToast('Item excluído com sucesso!', 'success');
                    fetchAndDisplayItems();
                } catch (error) {
                    reportError(error, 'handleDeleteAction');
                }
            }


            // --- Anexação de Event Listeners ---
            console.log("[module.js] Anexando listeners...");

            if (addBtn) {
                addBtn.addEventListener('click', () => {
                    console.log("[module.js] Botão 'Adicionar' clicado.");
                    try { 
                        if (!itemModal) throw new Error("'item-modal' é nulo. Não pode abrir.");
                        if (!itemForm) throw new Error("'item-form' é nulo. Não pode resetar.");
                        
                        itemForm.reset();
                        const idInput = itemForm.querySelector('input[name="id"]');
                        if (idInput) idInput.value = '';
                        
                        if (modalTitle) modalTitle.textContent = `Adicionar ${config.itemName}`;
                        
                        openModal(itemModal); // A função com log
                        
                    } catch (clickError) {
                        reportError(clickError, 'click no addBtn');
                    }
                });
                console.log("[module.js] Listener 'addBtn' anexado com sucesso.");
            } else {
                console.error("[module.js] Falha ao anexar listener: 'add-btn' NÃO encontrado.");
                showToast("Erro: Botão 'Adicionar' (add-btn) não foi encontrado no script.", "error");
            }

            if (itemForm) {
                itemForm.addEventListener('submit', handleFormSubmit);
                console.log("[module.js] Listener 'itemForm' anexado.");
            } else {
                console.error("[module.js] Falha ao anexar listener: 'item-form' NÃO encontrado.");
            }

            // Listeners para fechar modais
            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => closeModal(itemModal));
                console.log("[module.js] Listener 'cancelBtn' anexado.");
            } else {
                 console.warn("[module.js] Aviso: 'cancel-btn' NÃO encontrado.");
            }
            
            if (modalCloseBtn) {
                modalCloseBtn.addEventListener('click', () => closeModal(itemModal));
                console.log("[module.js] Listener 'modalCloseBtn' anexado.");
            }
            
            if (holeriteCloseBtn) {
                holeriteCloseBtn.addEventListener('click', () => closeModal(holeriteModal));
                console.log("[module.js] Listener 'holeriteCloseBtn' anexado.");
            } else {
                 console.warn("[module.js] Aviso: 'holerite-close-btn' NÃO encontrado.");
            }

            // Listener para ações na tabela
            if (itemListBody) {
                itemListBody.addEventListener('click', (e) => {
                    console.log("[module.js] Clique na lista detectado.");
                    try {
                        const target = e.target.closest('button');
                        if (!target) return;
                        
                        const action = target.dataset.action;
                        const tr = target.closest('tr');
                        if (!tr) return;

                        const id = tr.dataset.itemId;
                        if (!id) throw new Error("Não foi possível encontrar o 'data-item-id' na linha (tr) da tabela.");
                        
                        if (action === 'edit') handleEditAction(id);
                        else if (action === 'delete') handleDeleteAction(id);
                        else if (action === 'holerite') handleGenerateHolerite(id);

                    } catch (listClickError) {
                        reportError(listClickError, 'click na itemListBody');
                    }
                });
                console.log("[module.js] Listener 'itemListBody' anexado.");
            } else {
                console.error("[module.js] Falha ao anexar listener: 'item-list-body' NÃO encontrado.");
            }

            console.log("[module.js] Chamando fetchAndDisplayItems() pela primeira vez...");
            fetchAndDisplayItems(); // Carrega os dados

        } catch (domError) {
            // Pega erros que acontecem durante a inicialização (seletores, etc.)
            reportError(domError, 'DOMContentLoaded');
        }
    });
    // --- FIM DO 'DOMContentLoaded' ---

} catch (globalError) {
    // Pega erros que acontecem ANTES do DOM carregar
    reportError(globalError, 'Global');
}

console.log("module.js (versão específica RH com depuração) carregado.");
