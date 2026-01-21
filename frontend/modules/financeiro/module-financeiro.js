// Arquivo: frontend/modules/financeiro/module-financeiro.js
// (CORRIGIDO - Conserta o 'kpiPagar is not defined')

document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://127.0.0.1:8000'; 
    const ENDPOINT_FATURAS = '/api/financeiro/faturas/'; 
    const ENDPOINT_KPIS = '/api/financeiro/kpis';     

    // --- Seletores (Início da Correção) ---
    // O T54 só tinha 'kpiReceber'
    const kpiReceber = document.getElementById('kpi-total-receber');
    const kpiPagar = document.getElementById('kpi-total-pago'); // <-- CORREÇÃO
    const kpiSaldo = document.getElementById('kpi-saldo-atual'); // <-- CORREÇÃO
    
    const itemListBody = document.getElementById('item-list-body');
    const loadingItems = document.getElementById('loading-items');
    const novaFaturaBtn = document.getElementById('nova-fatura-btn');
    const itemModal = document.getElementById('item-modal'); 
    const itemForm = document.getElementById('item-form');   
    const modalTitle = document.getElementById('modal-title'); 
    const cancelItemBtn = document.getElementById('cancel-item-btn'); 
    const importarBtn = document.getElementById('importar-btn'); 
    const exportarBtn = document.getElementById('exportar-btn'); 
    // --- Fim da Correção ---

    let currentEditId = null;

    // --- Funções Auxiliares (Toast, Currency, Modal) ---
    function showToast(message, type = 'info') { 
        if (window.parent?.showToast) window.parent.showToast(message, type);
    }
    function formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
    }
    function openModal(item = null) {
        if (!itemModal || !itemForm || !modalTitle) { 
            showToast("Erro: HTML do modal não encontrado.", "error"); 
            return; 
        }
        itemModal.classList.add('is-open'); 
        itemForm.reset(); 

        if (item) {
            modalTitle.textContent = 'Editar Fatura';
            currentEditId = item.id; 
            itemForm.querySelector('[name="descricao"]').value = item.descricao || '';
            itemForm.querySelector('[name="valor"]').value = item.valor || 0;
            itemForm.querySelector('[name="data_vencimento"]').value = item.data_vencimento || '';
            itemForm.querySelector('[name="empresa_id"]').value = item.empresa_id || '';
            itemForm.querySelector('[name="status"]').value = item.status || 'Pendente';
        } else {
            modalTitle.textContent = 'Nova Fatura';
            currentEditId = null;
        }
    }
    function closeModal() { 
        if (itemModal) itemModal.classList.remove('is-open');
        currentEditId = null;
    }

    // --- Função de Autenticação (Já correta) ---
    function getAuthHeaders() {
        const token = window.parent.localStorage.getItem('accessToken');
        const headers = {
            'Content-Type': 'application/json'
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    // --- Funções de Dados (Fetch) ---
    
    async function fetchKpis() {
        // (As variáveis agora existem, então a verificação é completa)
        if (!kpiReceber || !kpiPagar || !kpiSaldo) return; 
        
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_KPIS}`, {
                headers: getAuthHeaders() 
            });
            if (!response.ok) throw new Error(`Erro KPIs: Status ${response.status}`);
            
            const kpis = await response.json();
            
            // (Isto agora vai funcionar)
            kpiReceber.textContent = formatCurrency(kpis.total_receber);
            kpiPagar.textContent = formatCurrency(kpis.total_pago);
            kpiSaldo.textContent = formatCurrency(kpis.saldo_atual); 
            
        } catch (error) {
            console.error("Erro ao buscar KPIs:", error.message);
            showToast(error.message, 'error');
            // (Isto agora vai funcionar)
            kpiReceber.textContent = "R$ --,--";
            kpiPagar.textContent = "R$ --,--";
            kpiSaldo.textContent = "R$ --,--";
        }
    }

    async function fetchAndDisplayTransacoes() {
        if (!itemListBody) return; 
        if (loadingItems) loadingItems.style.display = 'flex'; 
        itemListBody.innerHTML = ''; 
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_FATURAS}`, {
                headers: getAuthHeaders() 
            });
            if (!response.ok) throw new Error(`Erro Faturas: Status ${response.status}`);
            const items = await response.json(); 
            
            if (items.length === 0) {
                itemListBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-slate-400">Nenhuma fatura encontrada.</td></tr>';
            } else {
                items.forEach(item => {
                    const row = document.createElement('tr');
                    row.dataset.itemId = item.id;
                    row.innerHTML = `
                        <td class="p-4 border-b border-slate-700">${item.id}</td>
                        <td class="p-4 border-b border-slate-700">${item.descricao}</td>
                        <td class="p-4 border-b border-slate-700">${formatCurrency(item.valor)}</td>
                        <td class="p-4 border-b border-slate-700">${item.data_vencimento}</td>
                        <td class="p-4 border-b border-slate-700">${item.status}</td>
                        <td class="p-4 border-b border-slate-700 text-center action-buttons space-x-2"> 
                            <button class="btn btn-secondary btn-sm edit-btn" data-id="${item.id}" title="Editar Fatura"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-danger btn-sm delete-btn" data-id="${item.id}" title="Excluir Fatura"><i class="fas fa-trash-alt"></i></button>
                        </td>
                    `;
                    itemListBody.appendChild(row);
                });
            }
        } catch (error) { 
            console.error("Erro fetch faturas:", error);
            itemListBody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-red-400">Erro ao carregar faturas: ${error.message}</td></tr>`; 
            showToast(`Erro ao carregar faturas: ${error.message}`, 'error');
        } 
        finally { if (loadingItems) loadingItems.style.display = 'none'; }
    }

    // --- Funções de Ação (POST/PUT/DELETE) ---
    
    async function openModalForEdit(id) { 
         showToast("Carregando dados da fatura...", "info");
         try {
             // (O T54 estava certo, o backend (T49) não tem GET por ID)
             showToast("GET /faturas/{id} ainda não implementado no backend.", "warning");
         } catch (error) {
             console.error("Erro fetch fatura (edit):", error);
             showToast(`Erro ao carregar dados: ${error.message}`, 'error');
         }
     }

    async function handleFormSubmit(event) {
        event.preventDefault();
        const formData = new FormData(itemForm);
        const itemPayload = {
            descricao: formData.get('descricao'),
            valor: parseFloat(formData.get('valor')),
            data_emissao: formData.get('data_emissao'), 
            data_vencimento: formData.get('data_vencimento'), 
            empresa_id: parseInt(formData.get('empresa_id')),
            status: formData.get('status') || 'Pendente' 
        };

        const isEditing = !!currentEditId;
        let url = `${API_URL}${ENDPOINT_FATURAS}`;
        let method = 'POST';
        
        if (isEditing) {
            url = `${API_URL}${ENDPOINT_FATURAS}${currentEditId}`; 
            method = 'PUT';
        }

        try {
            const response = await fetch(url, { 
                method: method, 
                headers: getAuthHeaders(),
                body: JSON.stringify(itemPayload) 
            });
            if (!response.ok) { 
                const errorData = await response.json().catch(() => ({ detail: `Erro ${response.status}` }));
                throw new Error(errorData.detail || `Erro HTTP ${response.status}`); 
            }
            showToast(`Fatura ${isEditing ? 'atualizada' : 'criada'}!`, 'success');
            closeModal(); 
            fetchAndDisplayTransacoes(); 
            fetchKpis(); 
        } catch (error) { 
            console.error(`Erro ao salvar fatura:`, error); 
            showToast(`Erro ao salvar: ${error.message}`, 'error');
        }
    }

    async function handleDeleteAction(id) { 
        if (!confirm(`Excluir a fatura ID ${id}?`)) return;
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_FATURAS}${id}`, { 
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            
            if (response.status !== 204) { 
                const errorData = await response.json().catch(() => ({ detail: `Erro HTTP ${response.status}` }));
                throw new Error(errorData.detail || `Erro HTTP ${response.status}`); 
            }
            showToast('Fatura excluída!', 'success'); 
            fetchAndDisplayTransacoes(); 
            fetchKpis(); 
        } catch (error) { 
            console.error("Erro DELETE fatura:", error); 
            showToast(`Erro ao excluir: ${error.message}`, 'error'); 
        }
    }

    // --- Anexação de Event Listeners ---
    if(novaFaturaBtn) novaFaturaBtn.addEventListener('click', () => openModal()); 
    if(cancelItemBtn) cancelItemBtn.addEventListener('click', closeModal); 
    if(itemForm) itemForm.addEventListener('submit', handleFormSubmit); 
    if(importarBtn) importarBtn.addEventListener('click', () => showToast('Função "Importar" ainda não implementada.', 'info'));
    if(exportarBtn) exportarBtn.addEventListener('click', () => showToast('Função "Exportar" ainda não implementada.', 'info'));
    
    if(itemListBody) {
        itemListBody.addEventListener('click', (event) => {
            const target = event.target;
            const editButton = target.closest('.edit-btn');
            const deleteButton = target.closest('.delete-btn');

            if (editButton) {
                openModalForEdit(editButton.dataset.id);
            } else if (deleteButton) {
                handleDeleteAction(deleteButton.dataset.id);
            }
        });
    }

    // --- Carregar Dados Iniciais ---
    fetchKpis();
    fetchAndDisplayTransacoes();
});
