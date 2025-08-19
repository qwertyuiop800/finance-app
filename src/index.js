import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

import './index.css';


// Inicialização do localStorage (opcional)
const initializeLocalStorage = () => {
  if (!localStorage.getItem('transactions')) {
    localStorage.setItem('transactions', JSON.stringify([]));
  }
  if (!localStorage.getItem('categories')) {
    localStorage.setItem('categories', JSON.stringify({
      income: ['Salário', 'Freelance', 'Investimentos'],
      expense: ['Alimentação', 'Moradia', 'Transporte']
    }));
  }
};

initializeLocalStorage();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);