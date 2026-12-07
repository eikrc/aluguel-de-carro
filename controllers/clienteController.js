// CRUD de clientes. Cliente mexe só no próprio cadastro; agente consulta/edita/exclui qualquer um.
// (A CRIAÇÃO acontece no cadastro público, pois o cliente precisa de e-mail e senha.)
const Cliente = require('../models/Cliente');
const Usuario = require('../models/Usuario');
const Automovel = require('../models/Automovel');
const Pedido = require('../models/Pedido');
const ContratoCredito = require('../models/ContratoCredito');
const { dadosCliente } = require('../utils/formularios');
const { flash, erroNaTela, negar, naoEncontrado } = require('../utils/erros');

const pode = (req, id) => req.session.usuario.perfil === 'agente' || req.session.usuario.clienteId === id;

exports.listar = async (req, res) => {
  const clientes = await Cliente.find().sort('nome').lean();
  res.render('clientes/lista', { titulo: 'Clientes', clientes });
};

exports.detalhe = async (req, res) => {
  if (!pode(req, req.params.id)) return negar(req, res);
  const cliente = await Cliente.findById(req.params.id).lean();
  if (!cliente) return naoEncontrado(res);
  res.render('clientes/detalhe', { titulo: cliente.nome, cliente });
};

exports.formEditar = async (req, res) => {
  if (!pode(req, req.params.id)) return negar(req, res);
  const cliente = await Cliente.findById(req.params.id).lean();
  if (!cliente) return naoEncontrado(res);
  res.render('clientes/form', { titulo: 'Editar cliente', id: cliente._id, dados: cliente });
};

exports.atualizar = async (req, res) => {
  const { id } = req.params;
  if (!pode(req, id)) return negar(req, res);
  const cliente = await Cliente.findById(id);
  if (!cliente) return naoEncontrado(res);
  try {
    cliente.set(dadosCliente(req.body));
    await cliente.save(); // save() roda as validações do model
    if (req.session.usuario.clienteId === id) req.session.usuario.nome = cliente.nome;
    flash(req, 'sucesso', 'Cliente atualizado.');
    res.redirect('/clientes/' + id);
  } catch (err) {
    erroNaTela(res, err);
    res.render('clientes/form', { titulo: 'Editar cliente', id, dados: dadosCliente(req.body) });
  }
};

exports.excluir = async (req, res) => {
  const { id } = req.params;
  if (!pode(req, id)) return negar(req, res);
  // Regra: todo automóvel precisa ter proprietário -> não exclui quem ainda é dono de automóvel
  if (await Automovel.exists({ proprietarioModel: 'Cliente', proprietario: id })) {
    flash(req, 'erro', 'Não é possível excluir: o cliente ainda é proprietário de automóvel(is).');
    return res.redirect('/clientes/' + id);
  }
  const pedidos = await Pedido.find({ cliente: id }).select('_id');
  await ContratoCredito.deleteMany({ pedido: { $in: pedidos.map((p) => p._id) } });
  await Pedido.deleteMany({ cliente: id });
  await Usuario.deleteOne({ cliente: id });
  await Cliente.findByIdAndDelete(id);
  if (req.session.usuario.clienteId === id) return req.session.destroy(() => res.redirect('/login'));
  flash(req, 'sucesso', 'Cliente excluído.');
  res.redirect('/clientes');
};
