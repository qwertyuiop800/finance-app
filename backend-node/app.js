
// Backend limpo para recomeçar
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// Dados em memória (substitua por banco depois)
let categories = [
    { id: 1, name: 'Alimentação', type: 'expense' },
    { id: 2, name: 'Transporte', type: 'expense' },
    { id: 3, name: 'Salário', type: 'income' },
    { id: 4, name: 'Freelance', type: 'income' }
];
let transactions = [];

// Middlewares
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'DELETE', 'PUT', 'OPTIONS'],
    credentials: true
}));
app.use(bodyParser.json());

// Rotas de API
app.get('/api/categories', (req, res) => {
    res.json(categories);
});

app.post('/api/categories', (req, res) => {
    const { name, type } = req.body;
    if (!name || !type) {
        return res.status(400).json({ error: 'Nome e tipo são obrigatórios' });
    }
    const newCategory = { id: Date.now(), name, type };
    categories.push(newCategory);
    res.json(newCategory);
});

app.delete('/api/categories/:id', (req, res) => {
    const id = parseInt(req.params.id);
    console.log('Tentando deletar categoria com id:', id);
    categories = categories.filter(c => c.id !== id);
    res.status(200).json({ success: true });
});

app.get('/api/transactions', (req, res) => {
    res.json(transactions);
});

app.post('/api/transactions', (req, res) => {
    const { description, amount, date, categoryId, type } = req.body;
    if (!description || !amount || !date || !categoryId || !type) {
        return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }
    const newTransaction = {
        id: Date.now(),
        description,
        amount: parseFloat(amount),
        date,
        categoryId: parseInt(categoryId),
        type
    };
    transactions.push(newTransaction);
    res.json(newTransaction);
});

app.delete('/api/transactions/:id', (req, res) => {
    const id = parseInt(req.params.id);
    transactions = transactions.filter(t => t.id !== id);
    res.json({ success: true });
});

app.get('/api/reports/summary', (req, res) => {
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    res.json({
        totalIncome: income,
        totalExpenses: expenses,
        balance: income - expenses,
        transactionCount: transactions.length
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Backend rodando em http://localhost:${PORT}`);
});