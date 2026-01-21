// Arquivo: frontend/tela_de_login/assets/login.js (CORRIGIDO)

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');

    if (!loginForm) {
        console.error("Erro crítico: Formulário #login-form não encontrado.");
        return;
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        errorMessage.textContent = ''; 

        // --- INÍCIO DA CORREÇÃO (O 'Erro 401') ---
        //
        // O backend (main.py T47) espera JSON (UserLogin).
        // A versão anterior (T57) enviava FormData (baseado no T40/T42), o que 
        // falhava a autenticação e NUNCA salvava o 'accessToken'.
        
        // 1. Cria o payload JSON
        const loginPayload = {
            username: usernameInput.value,
            password: passwordInput.value
        };

        try {
            // 2. Envia os dados como JSON
            const response = await fetch('http://127.0.0.1:8000/api/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', // <--- A CORREÇÃO
                    'Accept': 'application/json'
                },
                body: JSON.stringify(loginPayload) // <--- A CORREÇÃO
            });

            const data = await response.json();

            if (!response.ok) {
                let errorMsg = 'Erro desconhecido.';
                if (data.detail) {
                    if (typeof data.detail === 'string') {
                        errorMsg = data.detail;
                    } else if (Array.isArray(data.detail)) {
                        errorMsg = data.detail[0].msg;
                    }
                }
                throw new Error(errorMsg);
            }

            // 5. Sucesso: Salva o token (Isto agora vai funcionar)
            if (data.access_token) {
                localStorage.setItem('accessToken', data.access_token);
                localStorage.setItem('userRole', data.role);
                
                // Redireciona para o "casco"
                window.location.href = '../app/index.html';
            } else {
                throw new Error('Token não recebido do servidor.');
            }

        } catch (error) {
            console.error('Erro no login:', error);
            errorMessage.textContent = error.message;
        }
        // --- FIM DA CORREÇÃO ---
    });
});
