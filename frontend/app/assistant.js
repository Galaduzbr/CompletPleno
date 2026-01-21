/*
 * frontend/app/assistant.js
 * (CORRIGIDO - Consertando o 422)
 */

(function() {
    
    console.log("Módulo Assistente (assistant.js) carregado.");

    // --- Seletores do Chat ---
    const toggleBtn = document.getElementById('assistant-toggle-btn');
    const panel = document.getElementById('assistant-panel');
    const closeBtn = document.getElementById('assistant-close-btn');
    const form = document.getElementById('assistant-form');
    const input = document.getElementById('assistant-input');
    const messagesBox = document.getElementById('assistant-messages');

    // --- Funções Auxiliares ---
    function getAuthHeaders() {
        const token = window.localStorage.getItem('accessToken');
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json' 
        };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    function addMessage(text, sender = 'bot') {
        if (!messagesBox) return;
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        msgDiv.textContent = text;
        messagesBox.appendChild(msgDiv);
        messagesBox.scrollTop = messagesBox.scrollHeight;
    }

    // --- Lógica Principal (Falar com a IA) ---
    async function handleChatSubmit(e) {
        e.preventDefault();
        const prompt = input.value;
        if (!prompt) return;

        addMessage(prompt, 'user');
        input.value = ''; 
        addMessage("Pensando...", 'bot-thinking'); 

        try {
            // --- INÍCIO DA CORREÇÃO (O '422 Unprocessable') ---
            // O schemas.py (T100) espera 'user_prompt', não 'prompt'.
            const payload = {
                user_prompt: prompt 
            };
            // --- FIM DA CORREÇÃO ---

            const response = await fetch('http://127.0.0.1:8000/api/assistant/', { 
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(payload) // Envia o payload correto
            });

            const data = await response.json();
            
            const thinkingMsg = messagesBox.querySelector('.bot-thinking');
            if (thinkingMsg) thinkingMsg.remove();

            if (!response.ok) {
                // (O [object Object] era porque o data.detail não era string)
                let errorMsg = data.detail || "Erro desconhecido";
                if (typeof errorMsg === 'object') {
                    errorMsg = data.detail[0]?.msg || JSON.stringify(data.detail);
                }
                throw new Error(errorMsg);
            }
            
            addMessage(data.response_text, 'bot'); // O schemas.py (T100) envia 'response_text'

        } catch (error) {
            console.error("Erro no chat do Assistente:", error);
            const thinkingMsg = messagesBox.querySelector('.bot-thinking');
            if (thinkingMsg) thinkingMsg.remove();
            
            addMessage(`Erro ao conectar com a IA: ${error.message}`, 'bot');
            input.value = prompt; 
        }
    }

    // --- Lógica de Inicialização e Eventos ---
    function initAssistant() {
        if (!panel || !toggleBtn || !closeBtn || !form) {
            console.error("HTML do Assistente (painel, botões) não foi encontrado no app/index.html!");
            return;
        }

        toggleBtn.addEventListener('click', () => panel.classList.add('is-open'));
        closeBtn.addEventListener('click', () => panel.classList.remove('is-open'));
        form.addEventListener('submit', handleChatSubmit);
    }

    // Trava de segurança (do T77)
    function checkAppJsReady() {
        if (window.showToast) {
            console.log("window.showToast() encontrado. Iniciando assistente...");
            initAssistant();
            window.showToast("Assistente (IA) pronto.", "success");
        } else {
            console.warn("Aguardando app.js (window.showToast) carregar...");
            setTimeout(checkAppJsReady, 100); 
        }
    }
    
    document.addEventListener('DOMContentLoaded', () => {
        checkAppJsReady();
    });

})();
