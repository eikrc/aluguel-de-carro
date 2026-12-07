// Ponto de entrada da aplicação: configura o Express e liga o servidor.
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const conectarBanco = require('./config/db');
const rotas = require('./routes');

const app = express();

// View engine: EJS gera o HTML (camada View do MVC)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Lê dados de formulários HTML e serve arquivos estáticos (CSS)
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Sessão: guarda quem está logado (em memória; suficiente para protótipo)
app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-de-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true }
}));

// Variáveis disponíveis em TODAS as views
app.use((req, res, next) => {
  res.locals.usuario = req.session.usuario || null;
  res.locals.mensagem = req.session.mensagem || null; // mensagem "flash" (aparece uma vez)
  delete req.session.mensagem;
  const fmt = (d, opts) => (d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC', ...opts }) : '');
  res.locals.data = (d) => fmt(d);
  res.locals.dataHora = (d) => (d ? new Date(d).toLocaleString('pt-BR') : '');
  res.locals.paraInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
  res.locals.moeda = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  next();
});

app.use('/', rotas);

// 404
app.use((req, res) => res.status(404).render('erro', { titulo: 'Não encontrado', texto: 'Página não encontrada.' }));

// Tratador de erros inesperados
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('erro', { titulo: 'Erro', texto: 'Ocorreu um erro: ' + err.message });
});

const PORT = process.env.PORT || 3000;
conectarBanco()
  .then(() => app.listen(PORT, () => console.log(`Servidor em http://localhost:${PORT}`)))
  .catch((err) => { console.error('Falha ao conectar no MongoDB:', err.message); process.exit(1); });
