// CRUD de automóveis. Todos os logados consultam; só agentes cadastram, editam e excluem.
const Automovel = require('../models/Automovel');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');
const Pedido = require('../models/Pedido');
const { flash, erroNaTela, naoEncontrado } = require('../utils/erros');

// O <select> de proprietário envia "Cliente:<id>" ou "Agente:<id>"
function dadosAutomovel(b) {
  const [proprietarioModel, proprietario] = String(b.proprietario || '').split(':');
  return { marca: b.marca, modelo: b.modelo, ano: b.ano, placa: b.placa, identificador: b.identificador, proprietarioModel, proprietario: proprietario || undefined };
}

async function renderForm(res, extras) {
  const [clientes, agentes] = await Promise.all([Cliente.find().sort('nome').lean(), Agente.find().sort('nome').lean()]);
  res.render('automoveis/form', { clientes, agentes, ...extras });
}

exports.listar = async (req, res) => {
  const automoveis = await Automovel.find().populate('proprietario').sort('marca modelo').lean();
  res.render('automoveis/lista', { titulo: 'Automóveis', automoveis });
};

exports.formNovo = (req, res) => renderForm(res, { titulo: 'Novo automóvel', acao: '/automoveis', dados: {} });

exports.criar = async (req, res) => {
  try {
    await Automovel.create(dadosAutomovel(req.body));
    flash(req, 'sucesso', 'Automóvel cadastrado.');
    res.redirect('/automoveis');
  } catch (err) {
    erroNaTela(res, err);
    renderForm(res, { titulo: 'Novo automóvel', acao: '/automoveis', dados: dadosAutomovel(req.body) });
  }
};

exports.formEditar = async (req, res) => {
  const a = await Automovel.findById(req.params.id).lean();
  if (!a) return naoEncontrado(res);
  renderForm(res, { titulo: 'Editar automóvel', acao: '/automoveis/' + a._id, dados: a });
};

exports.atualizar = async (req, res) => {
  const a = await Automovel.findById(req.params.id);
  if (!a) return naoEncontrado(res);
  try {
    a.set(dadosAutomovel(req.body));
    await a.save();
    flash(req, 'sucesso', 'Automóvel atualizado.');
    res.redirect('/automoveis');
  } catch (err) {
    erroNaTela(res, err);
    renderForm(res, { titulo: 'Editar automóvel', acao: '/automoveis/' + a._id, dados: dadosAutomovel(req.body) });
  }
};

exports.excluir = async (req, res) => {
  if (await Pedido.exists({ automovel: req.params.id })) {
    flash(req, 'erro', 'Não é possível excluir: há pedidos de aluguel para este automóvel.');
    return res.redirect('/automoveis');
  }
  await Automovel.findByIdAndDelete(req.params.id);
  flash(req, 'sucesso', 'Automóvel excluído.');
  res.redirect('/automoveis');
};
