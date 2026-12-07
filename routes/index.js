// Todas as rotas. Cada rota liga uma URL a uma função de controller.
// Express 5 já trata erros de funções async, então não precisa de try/catch aqui.
const express = require('express');
const { exigirLogin, exigirPerfil } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const home = require('../controllers/homeController');
const clientes = require('../controllers/clienteController');
const agentes = require('../controllers/agenteController');
const automoveis = require('../controllers/automovelController');
const pedidos = require('../controllers/pedidoController');
const contratos = require('../controllers/contratoController');

const router = express.Router();
const agente = exigirPerfil('agente');
const cliente = exigirPerfil('cliente');

// ----- Públicas -----
router.get('/login', auth.formLogin);
router.post('/login', auth.login);
router.post('/logout', auth.logout);
router.get('/cadastro/cliente', auth.formCadastroCliente);
router.post('/cadastro/cliente', auth.cadastrarCliente);
router.get('/cadastro/agente', auth.formCadastroAgente);
router.post('/cadastro/agente', auth.cadastrarAgente);

// ----- Tudo abaixo exige login -----
router.use(exigirLogin);
router.get('/', home.home);

// Clientes (cliente: só o próprio; agente: todos)
router.get('/clientes', agente, clientes.listar);
router.get('/clientes/:id', clientes.detalhe);
router.get('/clientes/:id/editar', clientes.formEditar);
router.post('/clientes/:id', clientes.atualizar);
router.post('/clientes/:id/excluir', clientes.excluir);

// Agentes
router.get('/agentes', agente, agentes.listar);
router.get('/agentes/:id/editar', agente, agentes.formEditar);
router.post('/agentes/:id', agente, agentes.atualizar);
router.post('/agentes/:id/excluir', agente, agentes.excluir);

// Automóveis (consulta: todos; alteração: agentes)
router.get('/automoveis', automoveis.listar);
router.get('/automoveis/novo', agente, automoveis.formNovo);
router.post('/automoveis', agente, automoveis.criar);
router.get('/automoveis/:id/editar', agente, automoveis.formEditar);
router.post('/automoveis/:id', agente, automoveis.atualizar);
router.post('/automoveis/:id/excluir', agente, automoveis.excluir);

// Pedidos ("/novo" vem ANTES de "/:id" para não ser confundido com um id)
router.get('/pedidos', pedidos.listar);
router.get('/pedidos/novo', cliente, pedidos.formNovo);
router.post('/pedidos', cliente, pedidos.criar);
router.get('/pedidos/:id', pedidos.detalhe);
router.get('/pedidos/:id/editar', cliente, pedidos.formEditar);
router.post('/pedidos/:id', cliente, pedidos.atualizar);
router.post('/pedidos/:id/cancelar', cliente, pedidos.cancelar);
router.post('/pedidos/:id/avaliar', agente, pedidos.avaliar);
router.post('/pedidos/:id/executar', agente, pedidos.executar);

// Contratos de crédito (agente do tipo Banco)
router.get('/pedidos/:id/contrato/novo', agente, contratos.formNovo);
router.post('/pedidos/:id/contrato', agente, contratos.criar);
router.get('/contratos/:id/editar', agente, contratos.formEditar);
router.post('/contratos/:id', agente, contratos.atualizar);
router.post('/contratos/:id/excluir', agente, contratos.excluir);

module.exports = router;
