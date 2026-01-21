// Arquivo: frontend/modules/erp/module-erp.js
// (Arquivo Novo)
// Este script busca dados de 3 APIs (Financeiro, CRM, Usuários)
// e os combina para criar o Relatório de Vendas (Turno 102).

document.addEventListener('DOMContentLoaded', () => {
    
    // --- URLs das APIs ---
    const API_URL = 'http://127.0.0.1:8000';
    const ENDPOINT_FATURAS = '/api/financeiro/faturas/';
    const ENDPOINT_CLIENTES = '/api/crm/empresas/';
    const ENDPOINT_USERS = '/api/users/'; // (Do módulo Configurações)

    // --- Seletores ---
    const tableBody = document.getElementById('report-table-body');
    const applyFiltersBtn = document.getElementById('apply-filters-btn');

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

    // --- Função Principal: Carregar e Cruzar Dados ---
    async function fetchAndDisplayReport() {
        tableBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-400"><i class="fas fa-spinner fa-spin mr-2"></i>Carregando e cruzando dados...</td></tr>`;
        
        try {
            // 1. Buscar todos os dados em paralelo
            const [faturasRes, clientesRes, usersRes] = await Promise.all([
                fetch(`${API_URL}${ENDPOINT_FATURAS}`, { headers: getAuthHeaders() }),
                fetch(`${API_URL}${ENDPOINT_CLIENTES}`, { headers: getAuthHeaders() }),
                fetch(`${API_URL}${ENDPOINT_USERS}`, { headers: getAuthHeaders() })
            ]);

            // Verifica se todas as respostas foram OK
            if (!faturasRes.ok) throw new Error('Falha ao buscar Faturas');
            if (!clientesRes.ok) throw new Error('Falha ao buscar Clientes (CRM)');
            if (!usersRes.ok) throw new Error('Falha ao buscar Usuários (Vendedores)');

            const faturas = await faturasRes.json();
            const clientes = await clientesRes.json();
            const users = await usersRes.json();

            // 2. Criar "Mapas" para cruzar os dados rapidamente
            // (Isso evita fazer N buscas ao banco, melhora a performance)
            const clienteMap = new Map(clientes.map(c => [c.id, c.nome]));
            const userMap = new Map(users.map(u => [u.id, u.username]));

            if (faturas.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="6" class="p-6 text-center text-slate-400">Nenhuma venda (fatura) encontrada.</td></tr>';
                return;
            }
            
            tableBody.innerHTML = ''; // Limpa o "Carregando"

            // 3. Renderizar a tabela com os dados cruzados
            faturas.forEach(fatura => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-850';

                // Busca os nomes nos Mapas
                const vendedorNome = userMap.get(fatura.vendedor_id) || 'N/A';
                const clienteNome = clienteMap.get(fatura.empresa_id) || 'N/A';
                
                // Formata o Status (Melhoria)
                let statusClass = 'text-yellow-400'; // Pendente
                if (fatura.status === 'Pago') statusClass = 'text-green-400';
                if (fatura.status === 'Atrasado') statusClass = 'text-red-400';

                tr.innerHTML = `
                    <td class="p-4 border-b border-slate-700">${fatura.id}</td>
                    <td class="p-4 border-b border-slate-700 font-medium">${vendedorNome}</td>
                    <td class="p-4 border-b border-slate-700">${clienteNome}</td>
                    <td class="p-4 border-b border-slate-700">R$ ${fatura.valor.toFixed(2)}</td>
                    <td class="p-4 border-b border-slate-700 font-bold ${statusClass}">${fatura.status}</td>
                    <td class="p-4 border-b border-slate-700">${fatura.data_vencimento}</td>
                `;
                tableBody.appendChild(tr);
            });

        } catch (error) {
            console.error("Erro ao carregar relatório ERP:", error);
            tableBody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-red-400">${error.message}</td></tr>`;
            showToast(error.message, 'error');
        }
    }

    // --- Anexação de Listeners ---
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            showToast("Filtros ainda não implementados.", "info");
            // (A lógica de filtro entraria aqui no futuro)
            fetchAndDisplayReport(); 
        });
    }

    // --- Carregamento Inicial ---
    fetchAndDisplayReport();
});
