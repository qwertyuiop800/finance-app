import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    transactionCount: 0
  });
  const [newTransaction, setNewTransaction] = useState({
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    categoryId: '',
    type: 'expense'
  });
  const [newCategory, setNewCategory] = useState({ name: '', type: 'expense' });
  const [activeTab, setActiveTab] = useState('transactions');
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Funções de API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [categoriesRes, transactionsRes, summaryRes] = await Promise.all([
        fetch(`${API_BASE_URL}/categories`),
        fetch(`${API_BASE_URL}/transactions`),
        fetch(`${API_BASE_URL}/reports/summary`)
      ]);

      if (categoriesRes.ok) setCategories(await categoriesRes.json());
      if (transactionsRes.ok) setTransactions(await transactionsRes.json());
      if (summaryRes.ok) setSummary(await summaryRes.json());
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      alert('Erro ao carregar dados. Verifique se o backend está rodando.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addTransaction = async () => {
    if (!newTransaction.description || !newTransaction.amount || !newTransaction.categoryId) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/transactions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTransaction)
      });

      if (response.ok) {
        setNewTransaction({
          description: '',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          categoryId: '',
          type: 'expense'
        });
        setShowTransactionModal(false);
        fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Erro ao criar transação');
      }
    } catch (error) {
      console.error('Erro ao criar transação:', error);
      alert('Erro ao criar transação');
    }
  };

  const addCategory = async () => {
    if (!newCategory.name) {
      alert('Por favor, digite o nome da categoria');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCategory)
      });

      if (response.ok) {
        setNewCategory({ name: '', type: 'expense' });
        setShowCategoryModal(false);
        fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Erro ao criar categoria');
      }
    } catch (error) {
      console.error('Erro ao criar categoria:', error);
      alert('Erro ao criar categoria');
    }
  };

  const deleteTransaction = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/transactions/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchData();
      } else {
        const error = await response.json();
        alert(error.error || 'Erro ao deletar transação');
      }
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      alert('Erro ao deletar transação');
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta categoria?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchData();
        return; // Não mostra alerta se deu certo
      }

      // Só tenta ler o JSON se não for ok
      let errorMsg = 'Erro ao deletar categoria';
      try {
        const error = await response.json();
        errorMsg = error?.error || errorMsg;
      } catch {}
      alert(errorMsg);

    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      alert('Erro ao deletar categoria');
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === parseInt(categoryId));
    return category ? category.name : 'Categoria não encontrada';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Finanças</h1>
        <p>Controle suas finanças pessoais de forma simples e eficiente</p>
      </header>

      {/* Cards de Resumo */}
      <div className="summary-cards">
        <div className="card">
          <h3>Saldo Total</h3>
          <p className={`amount ${summary.balance >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(summary.balance)}
          </p>
        </div>
        <div className="card">
          <h3>Receitas</h3>
          <p className="amount positive">{formatCurrency(summary.totalIncome)}</p>
        </div>
        <div className="card">
          <h3>Despesas</h3>
          <p className="amount negative">{formatCurrency(summary.totalExpenses)}</p>
        </div>
        <div className="card">
          <h3>Transações</h3>
          <p className="amount">{summary.transactionCount}</p>
        </div>
      </div>

      {/* Navegação por Abas */}
      <div className="tabs">
        <button
          className={`tab-button ${activeTab === 'transactions' ? 'active' : ''}`}
          onClick={() => setActiveTab('transactions')}
        >
          Transações
        </button>
        <button
          className={`tab-button ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Categorias
        </button>
      </div>

      {/* Conteúdo das Abas */}
      {activeTab === 'transactions' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Transações</h2>
            <button className="btn-primary" onClick={() => setShowTransactionModal(true)}>
              Nova Transação
            </button>
          </div>

          <div className="transactions-list">
            {transactions.length === 0 ? (
              <p className="empty-state">Nenhuma transação encontrada</p>
            ) : (
              transactions.map(transaction => (
                <div key={transaction.id} className="transaction-item">
                  <div className="transaction-info">
                    <h4>{transaction.description}</h4>
                    <p>{getCategoryName(transaction.categoryId)} • {new Date(transaction.date).toLocaleDateString('pt-BR')}</p>
                  </div>
                  <div className="transaction-amount">
                    <span className={transaction.type === 'income' ? 'positive' : 'negative'}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </span>
                    <button className="btn-delete" onClick={() => deleteTransaction(transaction.id)}>
                      Excluir
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="tab-content">
          <div className="section-header">
            <h2>Categorias</h2>
            <button className="btn-primary" onClick={() => setShowCategoryModal(true)}>
              Nova Categoria
            </button>
          </div>

          <div className="categories-grid">
            <div className="category-section">
              <h3>Categorias de Receita</h3>
              <div className="categories-list">
                {categories
                  .filter(cat => cat.type === 'income')
                  .map(category => (
                    <div key={category.id} className="category-item income">
                      <span>{category.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="badge">Receita</span>
                        <button
                          className="btn-delete"
                          onClick={() => deleteCategory(category.id)}
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="category-section">
              <h3>Categorias de Despesa</h3>
              <div className="categories-list">
                {categories
                  .filter(cat => cat.type === 'expense')
                  .map(category => (
                    <div key={category.id} className="category-item expense">
                      <span>{category.name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="badge">Despesa</span>
                        <button
                          className="btn-delete"
                          onClick={() => deleteCategory(category.id)}
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Nova Transação */}
      {showTransactionModal && (
        <div className="modal-overlay" onClick={() => setShowTransactionModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Adicionar Nova Transação</h3>
            <div className="form-group">
              <label>Descrição</label>
              <input
                type="text"
                value={newTransaction.description}
                onChange={(e) => setNewTransaction({ ...newTransaction, description: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Valor</label>
              <input
                type="number"
                step="0.01"
                value={newTransaction.amount}
                onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Data</label>
              <input
                type="date"
                value={newTransaction.date}
                onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Tipo</label>
              <select
                value={newTransaction.type}
                onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value, categoryId: '' })}
              >
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </div>
            <div className="form-group">
              <label>Categoria</label>
              <select
                value={newTransaction.categoryId}
                onChange={(e) => setNewTransaction({ ...newTransaction, categoryId: e.target.value })}
              >
                <option value="">Selecione a categoria</option>
                {categories
                  .filter(cat => cat.type === newTransaction.type)
                  .map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowTransactionModal(false)}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={addTransaction}>
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Nova Categoria */}
      {showCategoryModal && (
        <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Adicionar Nova Categoria</h3>
            <div className="form-group">
              <label>Nome</label>
              <input
                type="text"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Tipo</label>
              <select
                value={newCategory.type}
                onChange={(e) => setNewCategory({ ...newCategory, type: e.target.value })}
              >
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowCategoryModal(false)}>
                Cancelar
              </button>
              <button className="btn-primary" onClick={addCategory}>
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;