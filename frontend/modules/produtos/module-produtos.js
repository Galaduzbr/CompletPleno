// Arquivo: frontend/modules/produtos/module-produtos.js
// (Versão Corrigida - Conserta o erro 'toFixed' em preços nulos)

// --- LÓGICA DO CARRINHO (window.cart, etc.) ---
let cart = {}; 
function updateCartTable() {
    const tbody = document.getElementById('cart-table-body');
    const grandTotalEl = document.getElementById('grand-total');
    if (!tbody || !grandTotalEl) return;
    tbody.innerHTML = '';
    let totalGeral = 0;
    const cartItemIds = Object.keys(cart);
    if (cartItemIds.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-slate-500">Carrinho vazio.</td></tr>';
    } else {
        cartItemIds.forEach(id => {
            const item = cart[id]; 
            const subtotal = item.price * item.qty;
            totalGeral += subtotal;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="p-4 border-b border-slate-700">${item.name}</td>
                <td class="p-4 border-b border-slate-700">${item.price.toFixed(2)}</td>
                <td class="p-4 border-b border-slate-700">
                    <button class="px-2 py-0.5 rounded bg-slate-600 hover:bg-slate-500" onclick="window.changeQty(${id}, -1)">-</button>
                    <span class="mx-2">${item.qty}</span>
                    <button class="px-2 py-0.5 rounded bg-slate-600 hover:bg-slate-500" onclick="window.changeQty(${id}, 1)">+</button>
                </td>
                <td class="p-4 border-b border-slate-700">${subtotal.toFixed(2)}</td>
                <td class="p-4 border-b border-slate-700">
                    <button class="px-2 py-1 text-xs rounded bg-red-600 hover:bg-red-500 text-white" onclick="window.removeFromCart(${id})">Remover</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
    grandTotalEl.innerText = "R$ " + totalGeral.toFixed(2);
}
window.addToCart = (id, name, price) => {
    // Não permite adicionar itens "Premium" (preço nulo) ao carrinho
    if (price === null || typeof price === 'undefined') {
        showToast("Este item não pode ser adicionado ao carrinho.", "warning");
        return;
    }
    if (!cart[id]) { cart[id] = { name: name, price: price, qty: 1 }; } 
    else { cart[id].qty += 1; }
    updateCartTable();
}
window.removeFromCart = (id) => { delete cart[id]; updateCartTable(); }
window.changeQty = (id, delta) => {
    if (cart[id]) {
        cart[id].qty += delta;
        if (cart[id].qty <= 0) { removeFromCart(id); } 
        else { updateCartTable(); }
    }
}
// --- FIM DA LÓGICA DO CARRINHO ---


// --- LÓGICA DE CARREGAMENTO DO MÓDULO ---
document.addEventListener('DOMContentLoaded', () => {
    const API_URL = 'http://127.0.0.1:8000';
    const ENDPOINT_PRODUTOS = '/api/produtos/';
    const ENDPOINT_CLIENTES = '/api/crm/empresas/'; // API do CRM
    const ENDPOINT_FATURAS = '/api/financeiro/faturas/'; // API do Financeiro

    const productListBody = document.getElementById('product-list-body');
    const clienteSelect = document.getElementById('cliente-select');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    function showToast(message, type = 'info') { 
        if (window.parent?.showToast) window.parent.showToast(message, type);
    }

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
    
    async function fetchAndDisplayProdutos() {
        if (!productListBody) return;
        productListBody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-slate-400">Carregando produtos...</td></tr>';
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_PRODUTOS}`, {
                headers: getAuthHeaders() 
            });
            
            if (response.status === 401) throw new Error("Falha na autenticação (401). Recarregue o app.");
            if (!response.ok) throw new Error(`Erro ao buscar produtos: Status ${response.status}`);
            
            const produtos = await response.json(); 
            productListBody.innerHTML = ''; 
            
            produtos.forEach(item => {
                const row = document.createElement('tr');
                
                const btnClasses = "inline-flex items-center justify-center px-3 py-1.5 text-xs rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900";
                const btnPrimary = "text-white bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 focus:ring-pink-500";
                const btnSecondary = "text-slate-300 bg-slate-700/50 border border-slate-600 hover:bg-slate-700 focus:ring-slate-500";

                // vvv --- INÍCIO DA CORREÇÃO 'toFixed' --- vvv
                let precoDisplay = "";
                let buttonHtml = "";

                // O backend envia 'item.preco' (que pode ser null)
                if (item.preco !== null && typeof item.preco !== 'undefined') {
                    // Se o preço existe, formata
                    precoDisplay = `R$ ${item.preco.toFixed(2)}`;
                    buttonHtml = `<button class="${btnClasses} ${btnPrimary}" onclick="window.addToCart(${item.id}, '${item.nome}', ${item.preco})">Adicionar</button>`;
                } else {
                    // Se o preço for nulo (Premium)
                    precoDisplay = "Sob Consulta";
                    buttonHtml = `<button class="${btnClasses} ${btnSecondary}" disabled>Solicitar Contato</button>`;
                }
                // ^^^ --- FIM DA CORREÇÃO 'toFixed' --- ^^^

                row.innerHTML = `
                    <td class="p-4 border-b border-slate-700">${item.nome}</td>
                    <td class="p-4 border-b border-slate-700">${item.descricao}</td>
                    <td class="p-4 border-b border-slate-700">${precoDisplay}</td>
                    <td class="p-4 border-b border-slate-700">${buttonHtml}</td>
                `;
                productListBody.appendChild(row);
            });

        } catch (error) {
            console.error("Erro fetch produtos:", error);
            productListBody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-red-400">Erro ao carregar produtos: ${error.message}</td></tr>`;
            showToast(error.message, 'error');
        }
    }

    async function loadClientesDropdown() {
        if (!clienteSelect) return;
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_CLIENTES}`, {
                headers: getAuthHeaders() 
            }); 
            
            // vvv --- ADICIONA TRATAMENTO DE ERRO MELHOR --- vvv
            if (!response.ok) {
                const errData = await response.json().catch(() => ({detail: `Status ${response.status}`}));
                throw new Error(errData.detail || `Status ${response.status}`);
            }
            // ^^^ ------------------------------------------ ^^^

            const clientes = await response.json();
            
            clienteSelect.innerHTML = '<option value="">Selecione um cliente...</option>'; 
            
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id;
                option.textContent = `${cliente.nome} (ID: ${cliente.id})`;
                clienteSelect.appendChild(option);
            });
        } catch (error) { 
            console.error("Erro ao carregar clientes:", error);
            // vvv --- MOSTRA O ERRO CORRETO --- vvv
            clienteSelect.innerHTML = `<option value="">${error.message}</option>`;
            showToast(`Erro ao buscar clientes: ${error.message}`, 'error');
            // ^^^ ------------------------------ ^^^
        }
    }
    
    async function handleCheckout() {
        const clienteId = clienteSelect.value;
        const totalGeral = Object.values(cart).reduce((sum, item) => sum + (item.price * item.qty), 0);
        
        if (!clienteId) {
            showToast("Erro: Você precisa selecionar um cliente.", "error");
            return;
        }
        if (totalGeral <= 0) {
            showToast("Erro: Seu carrinho está vazio.", "error");
            return;
        }

        const hoje = new Date().toISOString().split('T')[0]; 
        const descricaoItens = Object.values(cart)
                                   .map(item => `${item.qty}x ${item.name}`)
                                   .join(', ');

        const faturaPayload = {
            descricao: `Venda de Produtos/Planos: ${descricaoItens}`,
            valor: totalGeral,
            data_emissao: hoje,
            data_vencimento: hoje,
            empresa_id: parseInt(clienteId), 
            status: "Pendente"
        };
        
        try {
            const response = await fetch(`${API_URL}${ENDPOINT_FATURAS}`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(faturaPayload)
            });

            if (!response.ok) {
                 const errorData = await response.json().catch(() => ({ detail: `Erro HTTP ${response.status}` }));
                 throw new Error(errorData.detail || `Erro HTTP ${response.status}`); 
            }
            
            showToast("Compra finalizada! Fatura criada no Financeiro.", "success");
            cart = {}; 
            updateCartTable(); 
            clienteSelect.value = ""; 

        } catch (error) {
            console.error("Erro ao criar fatura:", error);
            showToast(`Erro ao finalizar: ${error.message}`, 'error');
        }
    }

    // --- Anexação de Listeners ---
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
    
    // --- Carregar Dados Iniciais ---
    fetchAndDisplayProdutos();
    loadClientesDropdown(); 
});
