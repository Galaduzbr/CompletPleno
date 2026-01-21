// Arquivo: frontend/modules/configuracoes/configuracoes.js
// Lógica do CRUD para o Painel de Configurações (Usuários)

document.addEventListener('DOMContentLoaded', () => {

    // --- Seletores de Elementos ---
    const tableBody = document.getElementById('users-table-body');
    
    // Formulário de Adicionar
    const addUserForm = document.getElementById('add-user-form');
    const addUsernameInput = document.getElementById('add-username');
    const addEmailInput = document.getElementById('add-email');
    const addNomeCompletoInput = document.getElementById('add-nome_completo');
    const addPasswordInput = document.getElementById('add-password');

    // Modal de Edição
    const editModal = document.getElementById('edit-user-modal');
    const editForm = document.getElementById('edit-user-form');
    const editModalCloseBtn = document.getElementById('edit-modal-close');
    const editIdInput = document.getElementById('edit-user-id');
    const editUsernameInput = document.getElementById('edit-username');
    const editNomeCompletoInput = document.getElementById('edit-nome_completo');
    const editEmailInput = document.getElementById('edit-email');
    const editRoleInput = document.getElementById('edit-role');
    const editIsActiveInput = document.getElementById('edit-is_active');
    const editPasswordInput = document.getElementById('edit-password');

    // --- Configuração da API (URLs Corrigidas) ---
    const API_BASE_URL = 'http://127.0.0.1:8000';
    const USERS_LIST_CREATE_ENDPOINT = `${API_BASE_URL}/api/users/`; 
    const USERS_BASE_ENDPOINT = `${API_BASE_URL}/api/users`; 
    
    // vvv --- CORREÇÃO AQUI --- vvv
    const token = window.parent.localStorage.getItem('accessToken');
    // ^^^ --------------------- ^^^

    // --- Função de Toast (Comunicação com a Casca Principal) ---
    function showToast(message, type = 'info') {
        if (window.parent && typeof window.parent.showToast === 'function') {
            window.parent.showToast(message, type);
        } else {
            alert(message);
        }
    }

    // --- Verificação de Login e Headers ---
    if (!token) {
        showToast('Sessão expirada. Faça login novamente.', 'error');
        // Redireciona para o login na casca principal
        window.parent.location.href = 'login.html'; 
        return;
    }
    
    const AUTH_HEADER = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    };

    /**
     * 1. Carrega todos os usuários da API e preenche a tabela
     */
    async function loadUsers() {
        if (!tableBody) return; 

        try {
            // Chamada de listagem (GET /api/users/)
            const response = await fetch(USERS_LIST_CREATE_ENDPOINT, {
                method: 'GET',
                headers: AUTH_HEADER
            });

            if (response.status === 401) {
                showToast('Sessão expirada. Redirecionando...', 'error');
                window.parent.location.href = 'login.html';
                return;
            }
            if (response.status === 403) { 
                throw new Error('Acesso negado. Requer permissão de administrador.');
            }
            if (!response.ok) {
                const err = await response.json().catch(() => ({ detail: response.statusText }));
                throw new Error(err.detail || response.statusText);
            }

            const users = await response.json();
            
            tableBody.innerHTML = ''; 

            users.forEach(user => {
                const tr = document.createElement('tr');
                const roleBadge = user.role === 'admin' ? 'badge-admin' : 'badge-user';

                tr.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.username}</td>
                    <td>${user.nome_completo || 'N/A'}</td>
                    <td>${user.email}</td>
                    <td><span class="badge ${roleBadge}">${user.role}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-sm btn-edit" data-id="${user.id}">Editar</button>
                        <button class="btn btn-danger btn-sm btn-delete" data-id="${user.id}">Excluir</button>
                    </td>
                `;
                tableBody.appendChild(tr);
            });
            
            addTableButtonListeners();

        } catch (error) {
            console.error('Erro em loadUsers:', error);
            showToast(error.message, 'error');
        }
    }

    /**
     * 2. Adiciona os listeners aos botões de Editar e Excluir da tabela
     */
    function addTableButtonListeners() {
        document.querySelectorAll('.btn-edit').forEach(button => {
            button.addEventListener('click', (e) => {
                openEditModal(e.target.dataset.id);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(button => {
            button.addEventListener('click', (e) => {
                handleDeleteUser(e.target.dataset.id);
            });
        });
    }

    /**
     * 3. Lida com o clique no botão "Excluir"
     */
    async function handleDeleteUser(userId) {
        if (!confirm(`Tem certeza que deseja excluir o usuário ID ${userId}?`)) {
            return;
        }

        try {
            // Chamada DELETE /api/users/{id}
            const response = await fetch(`${USERS_BASE_ENDPOINT}/${userId}`, {
                method: 'DELETE',
                headers: AUTH_HEADER
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({ detail: 'Erro ao excluir usuário' }));
                throw new Error(err.detail || 'Erro ao excluir usuário');
            }

            showToast('Usuário excluído com sucesso!', 'success');
            loadUsers(); 

        } catch (error) {
            console.error('Erro em handleDeleteUser:', error);
            showToast(error.message, 'error');
        }
    }

    /**
     * 4. Lida com o clique no formulário "Adicionar Usuário"
     */
    addUserForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userData = {
            username: addUsernameInput.value,
            email: addEmailInput.value,
            nome_completo: addNomeCompletoInput.value,
            password: addPasswordInput.value
        };

        try {
            // Chamada POST /api/users/
            const response = await fetch(USERS_LIST_CREATE_ENDPOINT, {
                method: 'POST',
                headers: AUTH_HEADER,
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({ detail: 'Erro na requisição' }));
                const errorMsg = err.detail ? (typeof err.detail === 'string' ? err.detail : err.detail[0].msg) : 'Erro ao criar usuário';
                throw new Error(errorMsg);
            }

            showToast('Usuário criado com sucesso!', 'success');
            addUserForm.reset(); 
            loadUsers(); 

        } catch (error) {
            console.error('Erro em addUserForm submit:', error);
            showToast(error.message, 'error');
        }
    });


    /**
     * 5. Lógica do Modal de Edição (PUT)
     */
     
    // Abre o modal e busca os dados do usuário
    async function openEditModal(userId) {
        try {
            // Chamada GET /api/users/{id}
            const response = await fetch(`${USERS_BASE_ENDPOINT}/${userId}`, {
                method: 'GET',
                headers: AUTH_HEADER
            });
            if (!response.ok) throw new Error('Falha ao buscar dados do usuário para edição.');

            const user = await response.json();
            
            // Preenche o formulário do modal
            editIdInput.value = user.id;
            editUsernameInput.value = user.username;
            editNomeCompletoInput.value = user.nome_completo;
            editEmailInput.value = user.email;
            editRoleInput.value = user.role;
            editIsActiveInput.value = String(user.is_active); 
            editPasswordInput.value = ''; 

            // Abre o modal
            editModal.classList.add('is-open');

        } catch (error) {
            console.error('Erro em openEditModal:', error);
            showToast(error.message, 'error');
        }
    }

    // Fecha o modal
    function closeEditModal() {
        editModal.classList.remove('is-open');
    }

    editModalCloseBtn.addEventListener('click', closeEditModal);
    
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });

    // Salva as alterações do modal (PUT)
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userId = editIdInput.value;
        
        const updateData = {
            email: editEmailInput.value,
            nome_completo: editNomeCompletoInput.value,
            role: editRoleInput.value,
            is_active: (editIsActiveInput.value === 'true') 
        };

        if (editPasswordInput.value) {
            updateData.password = editPasswordInput.value;
        }

        try {
            // Chamada PUT /api/users/{id}
            const response = await fetch(`${USERS_BASE_ENDPOINT}/${userId}`, {
                method: 'PUT',
                headers: AUTH_HEADER,
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({ detail: 'Erro ao processar PUT' }));
                const errorMsg = err.detail || 'Erro ao atualizar usuário';
                throw new Error(errorMsg);
            }
            
            showToast('Usuário atualizado com sucesso!', 'success');
            closeEditModal();
            loadUsers(); 

        } catch (error) {
            console.error('Erro em editForm submit:', error);
            showToast(error.message, 'error');
        }
    });


    // --- Inicialização ---
    loadUsers();

});
