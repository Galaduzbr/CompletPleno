// Arquivo: frontend/modules/crm/module-crm.js
// (Versão COMPLETA - Corrigindo o botão 'Nova Empresa')

document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://127.0.0.1:8000'; 
    const ENDPOINT = '/api/crm/empresas/'; //

    // --- Seletores ---
    const addItemBtn = document.getElementById('add-item-btn');
    const itemListBody = document.getElementById('item-list-body');
    const loadingItems = document.getElementById('loading-items');
    const itemModal = document.getElementById('item-modal');
    const itemForm = document.getElementById('item-form');
    const modalTitle = document.getElementById('modal-title');
    const cancelItemBtn = document.getElementById('cancel-item-btn');
    // (Adicionando os seletores de filtro que esquecemos)
    const applyFiltersBtn = document.getElementById('apply-filters-btn');
    const searchInput = document.getElementById('search-input');

    let currentEditId = null; 

    // --- FUNÇÃO AUXILIAR DE AUTENTICAÇÃO ---
    function getAuthHeaders() {
        // vvv --- CORREÇÃO AQUI --- vvv
        const token = window.parent.localStorage.getItem('accessToken');
        // ^^^ --------------------- ^^^
        const headers = {
            'Content-Type': 'application/json'
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    // --- Funções Auxiliares ---
    function showToast(message, type = 'info') { 
        if (window.parent?.showToast) window.parent.showToast(message, type);
    }
    
    // ATUALIZADO (openModal com novos campos)
    function openModal(item = null) {
        if (!itemModal || !itemForm || !modalTitle) { 
            showToast("Erro: HTML do modal não encontrado.", "error"); 
            return; 
        }
        itemModal.classList.add('is-open');
        itemForm.reset(); 

        if (item) {
            modalTitle.textContent = 'Editar Empresa';
            currentEditId = item.id; 
            itemForm.querySelector('[name="nome"]').value = item.nome || '';
            itemForm.querySelector('[name="setor"]').value = item.setor || '';
            itemForm.querySelector('[name="telefone"]').value = item.telefone || '';
            itemForm.querySelector('[name="email"]').value = item.email || '';
            itemForm.querySelector('[name="cnpj"]').value = item.cnpj || '';
            itemForm.querySelector('[name="endereco"]').value = item.endereco || '';
            itemForm.querySelector('[name="cidade"]').value = item.cidade || '';
            itemForm.querySelector('[name="estado"]').value = item.estado || '';
        } else {
            modalTitle.textContent = 'Nova Empresa';
            currentEditId = null;
        }
    }

    function closeModal() { 
        if (itemModal) itemModal.classList.remove('is-open');
        currentEditId = null;
    }

    // --- Funções de Dados ---
    // ATUALIZADO (fetchAndDisplayItems com novas colunas)
    async function fetchAndDisplayItems() {
        if (!loadingItems || !itemListBody) return;
        loadingItems.style.display = 'flex'; 
        itemListBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-slate-400">Carregando empresas...</td></tr>';
        try {
            const response = await fetch(`${API_URL}${ENDPOINT}`, {
                 headers: getAuthHeaders()
            });
            if (!response.ok) throw new Error(`Falha ao buscar empresas (Status: ${response.status})`);
            const items = await response.json(); 
            
            if (items.length === 0) {
                itemListBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-slate-400">Nenhuma empresa encontrada.</td></tr>';
            } else {
                itemListBody.innerHTML = ''; // Limpa a tabela
                items.forEach(item => {
                    const row = document.createElement('tr');
                    row.dataset.itemId = item.id;
                    row.innerHTML = `
                        <td class="p-4 border-b border-slate-700">${item.id}</td>
                        <td class="p-4 border-b border-slate-700">${item.nome}</td>
                        <td class="p-4 border-b border-slate-700">${item.cnpj || '-'}</td>
                        <td class="p-4 border-b border-slate-700">${item.email || '-'}</td>
                        <td class="p-4 border-b border-slate-700">${item.telefone || '-'}</td>
                        <td class="p-4 border-b border-slate-700 text-center action-buttons space-x-2"> 
                            <button class="px-3 py-1.5 text-xs rounded text-white bg-slate-600 hover:bg-slate-500 edit-btn" data-id="${item.id}" title="Editar Empresa"><i class="fas fa-edit"></i></button>
                            <button class="px-3 py-1.5 text-xs rounded text-white bg-red-600 hover:bg-red-500 delete-btn" data-id="${item.id}" title="Excluir Empresa"><i class="fas fa-trash-alt"></i></button>
                        </td>
                    `;
                    itemListBody.appendChild(row);
                });
            }
        } catch (error) { 
            console.error("Erro fetch empresas:", error);
            itemListBody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-red-400">Erro ao carregar empresas.</td></tr>'; 
            showToast(`Erro ao carregar: ${error.message}`, 'error');
        } 
        finally { loadingItems.style.display = 'none'; }
    }

    // ATUALIZADO (handleFormSubmit com novos campos e PUT)
    async function handleFormSubmit(event) {
        event.preventDefault();
        const formData = new FormData(itemForm);
        
        const itemPayload = {
            nome: formData.get('nome'),
            setor: formData.get('setor'),
            telefone: formData.get('telefone'),
            email: formData.get('email'),
            cnpj: formData.get('cnpj'),
            endereco: formData.get('endereco'),
            cidade: formData.get('cidade'),
            estado: formData.get('estado')
        };

        const isEditing = !!currentEditId;
        let url = `${API_URL}${ENDPOINT}`;
        let method = 'POST';
        
        if (isEditing) {
             url = `${API_URL}${ENDPOINT}${currentEditId}`; 
             method = 'PUT';
        }

        try {
            const response = await fetch(url, { method: method, headers: getAuthHeaders(), body: JSON.stringify(itemPayload) });
            if (!response.ok) { 
                const errorData = await response.json().catch(() => ({ detail: `Erro ${response.status}` }));
                throw new Error(errorData.detail || `Erro HTTP ${response.status}`); 
            }
            showToast(`Empresa ${isEditing ? 'atualizada' : 'criada'}!`, 'success');
            closeModal(); 
            fetchAndDisplayItems(); 
        } catch (error) { 
            console.error(`Erro ao salvar empresa:`, error); 
            showToast(`Erro ao salvar: ${error.message}`, 'error');
        }
    }

    // ATUALIZADO (handleDeleteAction)
    async function handleDeleteAction(id) { 
        if (!confirm(`Excluir a empresa ID ${id}? (Isso pode falhar se ela tiver contatos ou faturas associadas)`)) return;
        
        try {
            const response = await fetch(`${API_URL}${ENDPOINT}${id}`, { method: 'DELETE', headers: getAuthHeaders() });
            
            if (response.status !== 204) { 
                 const errorData = await response.json().catch(() => ({ detail: `Erro HTTP ${response.status}` }));
                 throw new Error(errorData.detail || `Erro HTTP ${response.status}`); 
            }
            
            showToast('Empresa excluída!', 'success'); 
            fetchAndDisplayItems(); 
        } catch (error) { 
            console.error("Erro DELETE empresa:", error); 
            showToast(`Erro ao excluir: ${error.message}`, 'error'); 
        }
    }

    // ATUALIZADO (openModalForEdit - agora funcional)
    async function openModalForEdit(id) {
        showToast("Carregando dados da empresa...", "info");
        try {
             const response = await fetch(`${API_URL}${ENDPOINT}${id}`, { headers: getAuthHeaders() }); 
             if (!response.ok) throw new Error(`Falha GET empresa ${id} (Status: ${response.status})`);
             const item = await response.json();
             openModal(item); 
         } catch (error) {
             console.error("Erro fetch empresa (edit):", error);
             showToast(`Erro ao carregar dados: ${error.message}`, 'error');
         }
    }

    // --- Anexação de Event Listeners (A PARTE QUE FALTAVA) ---
    
    // Botões do Modal
    if(addItemBtn) addItemBtn.addEventListener('click', () => openModal()); 
    if(cancelItemBtn) cancelItemBtn.addEventListener('click', closeModal); 
    if(itemForm) itemForm.addEventListener('submit', handleFormSubmit); 

    // Botões de Filtro
    if (applyFiltersBtn) { applyFiltersBtn.addEventListener('click', fetchAndDisplayItems); }
    if (searchInput) { searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') fetchAndDisplayItems(); }); }

    // Botões da Tabela (Editar/Excluir)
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

    // Carregar dados iniciais
    fetchAndDisplayItems(); 
});
