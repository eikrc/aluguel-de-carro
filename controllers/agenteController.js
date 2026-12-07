// Consulta, edição e exclusão de agentes (o registro é feito no cadastro público).
const Agente = require('../models/Agente');
const Usuario = require('../models/Usuario');
const Automovel = require('../models/Automovel');
const Pedido = require('../models/Pedido');
const ContratoCredito = require('../models/ContratoCredito');
const { dadosAgente } = require('../utils/formularios');
const { flash, erroNaTela, negar, naoEncontrado } = require('../utils/erros');

const ehProprio = (req, id) => req.session.usuario.agenteId === id;

exports.listar = async (req, res) => {
  const agentes = await Agente.find().sort('nome').lean();
  res.render('agentes/lista', { titulo: 'Agentes', agentes });
};

exports.formEditar = async (req, res) => {
  if (!ehProprio(req, req.params.id)) return negar(req, res, 'Você só pode editar o seu próprio cadastro.');
  const agente = await Agente.findById(req.params.id).lean();
  if (!agente) return naoEncontrado(res);
  res.render('agentes/form', { titulo: 'Editar agente', id: agente._id, dados: agente });
};

exports.atualizar = async (req, res) => {
  const { id } = req.params;
  if (!ehProprio(req, id)) return negar(req, res, 'Você só pode editar o seu próprio cadastro.');
  const agente = await Agente.findById(id);
  if (!agente) return naoEncontrado(res);
  try {
    agente.set(dadosAgente(req.body));
    await agente.save();
    req.session.usuario.nome = agente.nome;
    req.session.usuario.tipoAgente = agente.tipo;
    flash(req, 'sucesso', 'Agente atualizado.');
    res.redirect('/agentes');
  } catch (err) {
    erroNaTela(res, err);
    res.render('agentes/form', { titulo: 'Editar agente', id, dados: dadosAgente(req.body) });
  }
};

exports.excluir = async (req, res) => {
  const { id } = req.params;
  if (!ehProprio(req, id)) return negar(req, res, 'Você só pode excluir o seu próprio cadastro.');
  // Não exclui agente que já aparece em automóveis, avaliações ou contratos (preserva o histórico)
  const emUso = (await Automovel.exists({ proprietarioModel: 'Agente', proprietario: id }))
    || (await Pedido.exists({ $or: [{ agente: id }, { 'avaliacao.agente': id }] }))
    || (await ContratoCredito.exists({ banco: id }));
  if (emUso) {
    flash(req, 'erro', 'Não é possível excluir: o agente possui automóveis, avaliações ou contratos vinculados.');
    return res.redirect('/agentes');
  }
  await Usuario.deleteOne({ agente: id });
  await Agente.findByIdAndDelete(id);
  req.session.destroy(() => res.redirect('/login'));
};
