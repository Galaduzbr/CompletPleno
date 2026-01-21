// Arquivo: frontend/app/app.js (CORRIGIDO E COMPLETO)

/**
 * Adiciona dinamicamente os botões do menu que são
 * apenas para o 'admin'.
 */
function setupAdminControls() {
    // 1. Pega o 'role' do usuário salvo no Login.
    const userRole = localStorage.getItem('userRole');

    if (userRole === 'admin') {
        console.log("Usuário 'admin' detectado. Adicionando menu de Configurações.");
        
        // 2. Encontra a lista (<ul>) da navegação principal.
        const navList = document.querySelector('#main-nav ul');
        if (!navList) return;

        // 3. Cria o novo item de menu (HTML) para 'Configurações'.
        const configLi = document.createElement('li');
        configLi.className = 'nav-item';
        
        // (Usando o ícone 'fa-cog' para Configurações)
        configLi.innerHTML = `
            <a href="#" class="nav-link" data-module="configuracoes">
                <i class="fas fa-cog"></i><span>Configurações</span>
            </a>
        `;
        
        // 4. Adiciona o novo botão ao final da lista do menu.
        navList.appendChild(configLi);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // --- CORREÇÃO: Executa a verificação de admin PRIMEIRO ---
    setupAdminControls();
    // --- FIM DA CORREÇÃO ---

    const iframe = document.getElementById('module-iframe');
    const navLinks = document.querySelectorAll('#main-nav a.nav-link'); // Agora vai incluir o botão 'Configurações'
    const toastElement = document.getElementById('toast-notification');
    const logoutBtn = document.getElementById('logout-btn');

    let toastTimeout;

    function showToast(message, type = 'info') {
        if (!toastElement) { return; }
        clearTimeout(toastTimeout);
        toastElement.textContent = message;
        
        let bgClass = 'bg-info';
        if (type === 'success') bgClass = 'bg-success';
        if (type === 'error') bgClass = 'bg-error';
        if (type === 'warning') bgClass = 'bg-warning';
        
        toastElement.className = 'toast-notification'; 
        toastElement.classList.add(bgClass, 'show');
        
        toastTimeout = setTimeout(() => toastElement.classList.remove('show'), 3000);
    }

    function loadModule(moduleName) {
        if (!moduleName) { 
            iframe.src = ''; 
            return; 
        }
        
        // O nome do arquivo .html principal dentro de cada pasta de módulo
        let fileName = 'index.html'; 
        
        const path = `../modules/${moduleName}/${fileName}`;
        iframe.src = path;
    }

    // Exporta as funções para o escopo global
    window.loadModule = loadModule;
    window.showToast = showToast;

    // Adiciona os listeners de clique aos links da navegação
    navLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            navLinks.forEach(navLink => navLink.parentElement.classList.remove('active'));
            link.parentElement.classList.add('active');
            loadModule(link.dataset.module);
        });
    });

    // Adiciona o listener ao botão "Sair"
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear(); // Limpa o token e o role
            window.location.href = '../tela_de_login/index.html'; 
        });
    }

    // Listener para o iframe enviar Toasts
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'showToast') {
            showToast(event.data.message, event.data.toastType);
        }
    });
    
    // Carrega o módulo 'dashboard' por padrão
    loadModule('dashboard');
});
