const API_BASE_URL = 'http://localhost:5000/api';

// Estado da aplicação
let transactions = [];
let categories = [];
let summary = {
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0
};

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Definir data padrão como hoje
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // Carregar dados iniciais
    loadData();
    
    // Configurar event listeners
    setupEventListeners();
});

function setupEventListeners() {
    // Form de transação
    document.getElementById('transaction-form').addEventListener('submit', function(e) {
        e.preventDefault();
        addTransaction();
    });
    
    // Form de categoria
    document.getElementById('category-form').addEventListener('submit', function(e) {
        e.preventDefault();
        addCategory();
    });

    // Event listener para o select de tipo na modal de transação
    document.getElementById('type').addEventListener('change', updateCategoryOptions);
}

// Funções de API
async function loadData() {
    showLoading(true);
    try {
        await Promise.all([
            loadCategories(),
            loadTransactions(),
            loadSummary()
        ]);
        
        updateUI();
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        showError('Erro ao carregar dados. Verifique se o backend está rodando.');
    } finally {
        showLoading(false);
    }
}

async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/categories`);
        if (response.ok) {
            categories = await response.json();
        } else {
            // Se não conseguir carregar do backend, usar categorias padrão
            categories = getDefaultCategories();
        }
    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
        categories = getDefaultCategories();
    }
}

async function loadTransactions() {
    try {
        const response = await fetch(`${API_BASE_URL}/transactions`);
        if (response.ok) {
            transactions = await response.json();
        } else {
            transactions = [];
        }
    } catch (error) {
        console.error('Erro ao carregar transações:', error);
        transactions = [];
    }
}

async function loadSummary() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/summary`);
        if (response.ok) {
            summary = await response.json();
        } else {
            calculateSummary();
        }
    } catch (error) {
        console.error('Erro ao carregar resumo:', error);
        calculateSummary();
    }
}

function getDefaultCategories() {
    return [
        { id: 1, name: 'Alimentação', type: 'expense' },
        { id: 2, name: 'Transporte', type: 'expense' },
        { id: 3, name: 'Moradia', type: 'expense' },
        { id: 4, name: 'Saúde', type: 'expense' },
        { id: 5, name: 'Educação', type: 'expense' },
        { id: 6, name: 'Lazer', type: 'expense' },
        { id: 7, name: 'Salário', type: 'income' },
        { id: 8, name: 'Freelance', type: 'income' },
        { id: 9, name: 'Investimentos', type: 'income' },
        { id: 10, name: 'Outros', type: 'income' }
    ];
}

function calculateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    summary = {
        totalIncome: income,
        totalExpenses: expenses,
        balance: income - expenses,
        transactionCount: transactions.length
    };
}

async function addTransaction() {
    const formData = {
        description: document.getElementById('description').value,
        amount: parseFloat(document.getElementById('amount').value),
        date: document.getElementById('date').value,
        categoryId: parseInt(document.getElementById('category').value),
        type: document.getElementById('type').value
    };

    if (!formData.description || !formData.amount || !formData.categoryId) {
        showError('Por favor, preencha todos os campos');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const newTransaction = await response.json();
            transactions.push(newTransaction);
        } else {
            // Se não conseguir salvar no backend, adicionar localmente
            const newTransaction = {
                id: Date.now(),
                ...formData,
                date: formData.date
            };
            transactions.push(newTransaction);
        }

        // Limpar formulário e fechar modal
        document.getElementById('transaction-form').reset();
        document.getElementById('date').value = new Date().toISOString().split('T')[0];
        closeTransactionModal();
        
        // Atualizar UI
        calculateSummary();
        updateUI();
        showSuccess('Transação adicionada com sucesso!');

    } catch (error) {
        console.error('Erro ao criar transação:', error);
        showError('Erro ao criar transação');
    }
}

async function addCategory() {
    const formData = {
        name: document.getElementById('category-name').value,
        type: document.getElementById('category-type').value
    };

    if (!formData.name) {
        showError('Por favor, digite o nome da categoria');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            const newCategory = await response.json();
            categories.push(newCategory);
        } else {
            // Se não conseguir salvar no backend, adicionar localmente
            const newCategory = {
                id: Date.now(),
                ...formData
            };
            categories.push(newCategory);
        }

        // Limpar formulário e fechar modal
        document.getElementById('category-form').reset();
        closeCategoryModal();
        
        // Atualizar UI
        updateUI();
        showSuccess('Categoria adicionada com sucesso!');

    } catch (error) {
        console.error('Erro ao criar categoria:', error);
        showError('Erro ao criar categoria');
    }
}

async function deleteTransaction(id) {
    if (!confirm('Tem certeza que deseja excluir esta transação?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
            method: 'DELETE'
        });

        // Remover da lista local independentemente da resposta do backend
        transactions = transactions.filter(t => t.id !== id);
        
        // Atualizar UI
        calculateSummary();
        updateUI();
        showSuccess('Transação excluída com sucesso!');

    } catch (error) {
        console.error('Erro ao deletar transação:', error);
        // Ainda assim remover localmente
        transactions = transactions.filter(t => t.id !== id);
        calculateSummary();
        updateUI();
        showError('Erro ao conectar com o servidor, mas transação foi removida localmente');
    }
}

// Funções de UI
function updateUI() {
    updateSummaryCards();
    updateTransactionsList();
    updateCategoriesList();
    updateReports();
    updateCategoryOptions();
}

function updateSummaryCards() {
    document.getElementById('balance').textContent = formatCurrency(summary.balance);
    document.getElementById('balance').className = `amount ${summary.balance >= 0 ? 'positive' : 'negative'}`;
    
    document.getElementById('income').textContent = formatCurrency(summary.totalIncome);
    document.getElementById('expenses').textContent = formatCurrency(summary.totalExpenses);
    document.getElementById('transactionCount').textContent = summary.transactionCount;
}

function updateTransactionsList() {
    const container = document.getElementById('transactions-list');
    
    if (transactions.length === 0) {
        container.innerHTML = '<p class="empty-state">Nenhuma transação encontrada</p>';
        return;
    }

    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    container.innerHTML = sortedTransactions.map(transaction => `
        <div class="transaction-item">
            <div class="transaction-info">
                <h4>${transaction.description}</h4>
                <p>${getCategoryName(transaction.categoryId)} • ${formatDate(transaction.date)}</p>
            </div>
            <div class="transaction-amount">
                <span class="${transaction.type === 'income' ? 'positive' : 'negative'}">
                    ${transaction.type === 'income' ? '+' : '-'}${formatCurrency(transaction.amount)}
                </span>
                <button class="btn-delete" onclick="deleteTransaction(${transaction.id})">
                    Excluir
                </button>
            </div>
        </div>
    `).join('');
}

function updateCategoriesList() {
    const incomeContainer = document.getElementById('income-categories');
    const expenseContainer = document.getElementById('expense-categories');
    
    const incomeCategories = categories.filter(cat => cat.type === 'income');
    const expenseCategories = categories.filter(cat => cat.type === 'expense');
    
    if (incomeCategories.length === 0) {
        incomeContainer.innerHTML = '<p class="empty-state">Nenhuma categoria de receita encontrada</p>';
    } else {
        incomeContainer.innerHTML = incomeCategories.map(category => `
            <div class="category-item income">
                <span>${category.name}</span>
                <span class="badge">Receita</span>
            </div>
        `).join('');
    }
    
    if (expenseCategories.length === 0) {
        expenseContainer.innerHTML = '<p class="empty-state">Nenhuma categoria de despesa encontrada</p>';
    } else {
        expenseContainer.innerHTML = expenseCategories.map(category => `
            <div class="category-item expense">
                <span>${category.name}</span>
                <span class="badge">Despesa</span>
            </div>
        `).join('');
    }
}

function updateReports() {
    document.getElementById('report-income').textContent = formatCurrency(summary.totalIncome);
    document.getElementById('report-expenses').textContent = formatCurrency(summary.totalExpenses);
    document.getElementById('report-balance').textContent = formatCurrency(summary.balance);
    document.getElementById('report-balance').className = `value ${summary.balance >= 0 ? 'positive' : 'negative'}`;
    
    // Atualizar gráfico de despesas por categoria
    updateExpensesByCategory();
}

function updateExpensesByCategory() {
    const container = document.getElementById('expenses-by-category');
    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    
    if (expenseTransactions.length === 0) {
        container.innerHTML = '<p class="chart-placeholder">Adicione algumas despesas para ver os gráficos</p>';
        return;
    }
    
    // Agrupar despesas por categoria
    const expensesByCategory = {};
    expenseTransactions.forEach(transaction => {
        const categoryName = getCategoryName(transaction.categoryId);
        if (!expensesByCategory[categoryName]) {
            expensesByCategory[categoryName] = 0;
        }
        expensesByCategory[categoryName] += parseFloat(transaction.amount);
    });
    
    // Criar visualização simples
    const sortedCategories = Object.entries(expensesByCategory)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5); // Top 5 categorias
    
    container.innerHTML = `
        <div class="category-chart">
            ${sortedCategories.map(([category, amount]) => {
                const percentage = (amount / summary.totalExpenses * 100).toFixed(1);
                return `
                    <div class="chart-item">
                        <div class="chart-label">
                            <span>${category}</span>
                            <span>${formatCurrency(amount)} (${percentage}%)</span>
                        </div>
                        <div class="chart-bar">
                            <div class="chart-fill" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
    
    // Adicionar estilos para o gráfico se não existirem
    if (!document.getElementById('chart-styles')) {
        const style = document.createElement('style');
        style.id = 'chart-styles';
        style.textContent = `
            .category-chart {
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            .chart-item {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            .chart-label {
                display: flex;
                justify-content: space-between;
                font-size: 0.875rem;
                font-weight: 500;
            }
            .chart-bar {
                height: 8px;
                background: #e2e8f0;
                border-radius: 4px;
                overflow: hidden;
            }
            .chart-fill {
                height: 100%;
                background: linear-gradient(90deg, #ef4444, #dc2626);
                transition: width 0.3s ease;
            }
        `;
        document.head.appendChild(style);
    }
}

function updateCategoryOptions() {
    const categorySelect = document.getElementById('category');
    const type = document.getElementById('type').value;
    
    const filteredCategories = categories.filter(cat => cat.type === type);
    
    categorySelect.innerHTML = '<option value="">Selecione a categoria</option>' +
        filteredCategories.map(category => 
            `<option value="${category.id}">${category.name}</option>`
        ).join('');
}

// Funções de navegação
function showTab(tabName) {
    // Remover classe active de todos os botões
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    
    // Esconder todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    
    // Mostrar aba selecionada
    document.getElementById(`${tabName}-tab`).style.display = 'block';
    
    // Adicionar classe active ao botão clicado
    // O 'event' não está disponível diretamente aqui, então vamos pegar o botão pelo ID ou classe
    // Para simplificar, vamos assumir que o botão clicado é o que tem o id correspondente à aba
    const clickedButton = document.querySelector(`.tab-button[onclick*='${tabName}']`);
    if (clickedButton) {
        clickedButton.classList.add('active');
    }
}

// Funções de modal
function openTransactionModal() {
    document.getElementById('transaction-modal').style.display = 'flex';
    updateCategoryOptions();
}

function closeTransactionModal() {
    document.getElementById('transaction-modal').style.display = 'none';
    document.getElementById('transaction-form').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

function openCategoryModal() {
    document.getElementById('category-modal').style.display = 'flex';
}

function closeCategoryModal() {
    document.getElementById('category-modal').style.display = 'none';
    document.getElementById('category-form').reset();
}

// Funções utilitárias
function formatCurrency(amount) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(amount);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('pt-BR');
}

function getCategoryName(categoryId) {
    const category = categories.find(c => c.id === parseInt(categoryId));
    return category ? category.name : 'Categoria não encontrada';
}

function showLoading(show) {
    document.getElementById('loading').style.display = show ? 'flex' : 'none';
}

function showError(message) {
    alert('Erro: ' + message);
}

function showSuccess(message) {
    // Criar notificação simples
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #059669;
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1001;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Adicionar estilos para animação de notificação
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(notificationStyles);