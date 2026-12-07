// Login, logout e cadastro público de clientes e agentes.
const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');
const { dadosCliente, dadosAgente } = require('../utils/formularios');
const { flash, erroNaTela } = require('../utils/erros');

function validarCredenciais(email, senha) {
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Informe um e-mail válido.');
  if (!senha || senha.length < 6) throw new Error('A senha deve ter pelo menos 6 caracteres.');
}

async function emailLivre(email) {
  if (await Usuario.exists({ email: email.toLowerCase().trim() })) throw new Error('Este e-mail já está cadastrado.');
}

exports.formLogin = (req, res) => res.render('login', { titulo: 'Entrar', email: '' });

exports.login = async (req, res) => {
  const { email = '', senha = '' } = req.body;
  const user = await Usuario.findOne({ email: email.toLowerCase().trim() }).populate('cliente agente');
  if (!user || !(await bcrypt.compare(senha, user.senhaHash))) {
    erroNaTela(res, 'E-mail ou senha inválidos.');
    return res.render('login', { titulo: 'Entrar', email });
  }
  const pessoa = user.cliente || user.agente;
  req.session.usuario = {
    id: String(user._id), email: user.email, perfil: user.perfil, nome: pessoa.nome,
    clienteId: user.cliente ? String(user.cliente._id) : null,
    agenteId: user.agente ? String(user.agente._id) : null,
    tipoAgente: user.agente ? user.agente.tipo : null
  };
  res.redirect('/');
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/login'));

exports.formCadastroCliente = (req, res) => res.render('cadastro-cliente', { titulo: 'Cadastro de cliente', dados: { vinculos: [] } });

exports.cadastrarCliente = async (req, res) => {
  const { email, senha } = req.body;
  let cliente;
  try {
    validarCredenciais(email, senha);
    await emailLivre(email);
    cliente = await Cliente.create(dadosCliente(req.body));
    await Usuario.create({ email, senhaHash: await bcrypt.hash(senha, 10), perfil: 'cliente', cliente: cliente._id });
    flash(req, 'sucesso', 'Cadastro realizado! Faça login.');
    res.redirect('/login');
  } catch (err) {
    if (cliente) await Cliente.findByIdAndDelete(cliente._id); // desfaz se o usuário não foi criado
    erroNaTela(res, err);
    res.render('cadastro-cliente', { titulo: 'Cadastro de cliente', dados: { ...dadosCliente(req.body), email } });
  }
};

exports.formCadastroAgente = (req, res) => res.render('cadastro-agente', { titulo: 'Cadastro de agente', dados: {} });

exports.cadastrarAgente = async (req, res) => {
  const { email, senha } = req.body;
  let agente;
  try {
    validarCredenciais(email, senha);
    await emailLivre(email);
    agente = await Agente.create(dadosAgente(req.body));
    await Usuario.create({ email, senhaHash: await bcrypt.hash(senha, 10), perfil: 'agente', agente: agente._id });
    flash(req, 'sucesso', 'Agente cadastrado! Faça login.');
    res.redirect('/login');
  } catch (err) {
    if (agente) await Agente.findByIdAndDelete(agente._id);
    erroNaTela(res, err);
    res.render('cadastro-agente', { titulo: 'Cadastro de agente', dados: { ...dadosAgente(req.body), email } });
  }
};
