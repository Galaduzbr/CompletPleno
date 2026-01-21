// Arquivo: frontend/modules/sac/module-sac.js
// (Adiciona a lógica do Relógio/Data e 'Prioridade')

document.addEventListener('DOMContentLoaded', () => {
    
    // --- URLs das APIs ---
    const API_URL = 'http://127.0.0.1:8000';
    const ENDPOINT_TAREFAS = '/api/tarefas/'; 
    const ENDPOINT_CLIENTES = '/api/crm/empresas/';
    const ENDPOINT_USERS = '/api/users/';

    // --- Seletores do Formulário ---
    const ticketForm = document.getElementById('sac-ticket-form');
    const clienteSelect = document.getElementById('sac-cliente');
    const atendenteSelect = document.getElementById('sac-atendente');
    const assuntoInput = document.getElementById('sac-assunto');
    const descricaoInput = document.getElementById('sac-descricao');
    const alarmeInput = document.getElementById('sac-alarme');
    const statusInput = document.getElementById('sac-status');
    const prioridadeInput = document.getElementById('sac-prioridade');
    
    // vvv --- INÍCIO DA CORREÇÃO (Seletores do Relógio/Data) --- vvv
    const relogioPlaceholder = document.getElementById('relogio-placeholder');
    const dataPlaceholder = document.getElementById('data-placeholder'); // (Novo)
    // ^^^ --- FIM DA CORREÇÃO --- ^^^
    const dashboardPlaceholder = document.getElementById('dashboard-placeholder');

    // --- Funções Auxiliares (Toast e Auth) ---
    function showToast(message, type = 'info') { 
        if (window.parent?.showToast) {
            window.parent.showToast(message, type);
        }
    }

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

    // --- Funções de Carregamento dos Dropdowns ---
    async function loadClientes() {
        if (!clienteSelect) return;
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_CLIENTES}`, { headers: getAuthHeaders() });
            if (!response.ok) throw new Error('Falha ao buscar clientes');
            const clientes = await response.json();
            
            clienteSelect.innerHTML = '<option value="">Selecione o Cliente (Empresa)...</option>'; 
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id;
                option.textContent = cliente.nome;
                clienteSelect.appendChild(option);
            });
        } catch (error) {
            console.error("Erro ao carregar clientes:", error);
            clienteSelect.innerHTML = `<option value="">${error.message}</option>`;
        }
    }

    async function loadAtendentes() {
        if (!atendenteSelect) return;
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_USERS}`, { headers: getAuthHeaders() });
            if (!response.ok) throw new Error('Falha ao buscar usuários');
            const usuarios = await response.json();
            
            atendenteSelect.innerHTML = '<option value="">Atribuir a um atendente...</option>'; 
            usuarios.forEach(user => {
                const option = document.createElement('option');
                option.value = user.id;
                option.textContent = user.full_name || user.username; 
                atendenteSelect.appendChild(option);
            });
        } catch (error) {
            console.error("Erro ao carregar atendentes:", error);
            atendenteSelect.innerHTML = `<option value="">${error.message}</option>`;
        }
    }
    
    // vvv --- INÍCIO DA CORREÇÃO (Lógica do Relógio e Data) --- vvv
    
    // 1. Lógica do Relógio
    function updateRelogio() {
        const agora = new Date();
        
        // Relógio
        if (relogioPlaceholder) {
            const horas = String(agora.getHours()).padStart(2, '0');
            const minutos = String(agora.getMinutes()).padStart(2, '0');
            const segundos = String(agora.getSeconds()).padStart(2, '0');
            relogioPlaceholder.textContent = `${horas}:${minutos}:${segundos}`;
        }
        
        // Data
        if (dataPlaceholder) {
            const data = agora.toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            dataPlaceholder.textContent = data;
        }
    }
    // ^^^ --- FIM DA CORREÇÃO --- ^^^

    // 2. Lógica do Dashboardzinho (Tickets Ativos)
    async function loadDashboardData() {
        if (!dashboardPlaceholder) return;
        
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_TAREFAS}`, { headers: getAuthHeaders() });
            if (!response.ok) throw new Error('Falha ao buscar tickets');
            const tarefas = await response.json();
            const ticketsAtivos = tarefas.filter(t => t.status !== "Concluído");
            
            dashboardPlaceholder.innerHTML = `
                <p class="text-6xl font-bold text-yellow-400">${ticketsAtivos.length}</p>
            `;
        } catch (error) {
            console.error("Erro ao carregar dashboardzinho:", error);
            dashboardPlaceholder.innerHTML = `<p class="text-2xl font-bold text-red-400">?</p>`;
        }
    }
    
    // --- Função Principal: Enviar Ticket ---
    async function handleFormSubmit(event) {
        event.preventDefault();

        let dataAlarmeUTC = null;
        if (alarmeInput.value) {
            dataAlarmeUTC = new Date(alarmeInput.value).toISOString();
        }

        const ticketPayload = {
            titulo: assuntoInput.value,
            descricao: descricaoInput.value,
            status: statusInput.value,
            data_alarme: dataAlarmeUTC,
            prioridade: prioridadeInput.value,
            empresa_id: parseInt(clienteSelect.value), 
            owner_id: parseInt(atendenteSelect.value)
        };
        
        if (!ticketPayload.titulo || !ticketPayload.empresa_id || !ticketPayload.owner_id) {
            showToast("Assunto, Cliente e Atendente são obrigatórios.", "warning");
            return;
        }

        try {
            const response = await fetch(`${API_URL}${ENDPOINT_TAREFAS}`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(ticketPayload)
            });

            if (!response.ok) {
                 const errData = await response.json();
                 throw new Error(errData.detail || `Falha ao criar ticket (Status: ${response.status})`);
            }
            
            showToast("Ticket criado com sucesso e enviado para Tarefas!", "success");
            ticketForm.reset(); 
            loadDashboardData(); // Atualiza o "Dashboardzinho"

        } catch (error) {
            console.error("Erro ao criar ticket:", error);
            showToast(error.message, 'error');
        }
    }

    // --- Anexação de Listeners ---
    if (ticketForm) {
        ticketForm.addEventListener('submit', handleFormSubmit);
    }

    // --- Carregamento Inicial ---
    loadClientes();
    loadAtendentes();
    loadDashboardData();
    updateRelogio(); // Roda uma vez imediatamente
    setInterval(updateRelogio, 1000); // Atualiza o relógio a cada segundo
});
