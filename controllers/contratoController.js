// Contrato de crédito (opcional): criado por agente do tipo Banco para pedido aprovado/em execução.
const Pedido = require('../models/Pedido');
const ContratoCredito = require('../models/ContratoCredito');
const { flash, erroNaTela, negar, naoEncontrado } = require('../utils/erros');

const STATUS_PERMITIDOS = ['Aprovado', 'Contrato em execução'];
const ehBanco = (req) => req.session.usuario.tipoAgente === 'Banco';
const dadosContrato = (b) => ({ valorFinanciado: Number(String(b.valorFinanciado || '').replace(',', '.')), prazoMeses: Number(b.prazoMeses), situacao: b.situacao || 'Ativo' });

exports.formNovo = async (req, res) => {
  if (!ehBanco(req)) return negar(req, res, 'Apenas agentes do tipo Banco concedem crédito.');
  const pedido = await Pedido.findById(req.params.id).populate('cliente automovel').lean();
  if (!pedido) return naoEncontrado(res);
  if (!STATUS_PERMITIDOS.includes(pedido.status) || await ContratoCredito.exists({ pedido: pedido._id })) {
    flash(req, 'erro', 'Este pedido não pode receber contrato de crédito (precisa estar aprovado e sem contrato).');
    return res.redirect('/pedidos/' + pedido._id);
  }
  res.render('contratos/form', { titulo: 'Novo contrato de crédito', pedido, acao: `/pedidos/${pedido._id}/contrato`, dados: {} });
};

exports.criar = async (req, res) => {
  if (!ehBanco(req)) return negar(req, res, 'Apenas agentes do tipo Banco concedem crédito.');
  const pedido = await Pedido.findById(req.params.id).populate('cliente automovel').lean();
  if (!pedido) return naoEncontrado(res);
  if (!STATUS_PERMITIDOS.includes(pedido.status)) {
    flash(req, 'erro', 'O pedido precisa estar aprovado (e não cancelado) para receber contrato.');
    return res.redirect('/pedidos/' + pedido._id);
  }
  try {
    await ContratoCredito.create({ ...dadosContrato(req.body), pedido: pedido._id, banco: req.session.usuario.agenteId });
    flash(req, 'sucesso', 'Contrato de crédito criado.');
    res.redirect('/pedidos/' + pedido._id);
  } catch (err) {
    erroNaTela(res, err);
    res.render('contratos/form', { titulo: 'Novo contrato de crédito', pedido, acao: `/pedidos/${pedido._id}/contrato`, dados: dadosContrato(req.body) });
  }
};

async function carregarDoBanco(req, res) {
  const contrato = await ContratoCredito.findById(req.params.id);
  if (!contrato) { naoEncontrado(res); return null; }
  if (String(contrato.banco) !== req.session.usuario.agenteId) { negar(req, res, 'Apenas o banco que concedeu o crédito pode alterá-lo.'); return null; }
  return contrato;
}

exports.formEditar = async (req, res) => {
  const contrato = await carregarDoBanco(req, res);
  if (!contrato) return;
  const pedido = await Pedido.findById(contrato.pedido).populate('cliente automovel').lean();
  res.render('contratos/form', { titulo: 'Editar contrato de crédito', pedido, acao: `/contratos/${contrato._id}`, dados: contrato.toObject() });
};

exports.atualizar = async (req, res) => {
  const contrato = await carregarDoBanco(req, res);
  if (!contrato) return;
  try {
    contrato.set(dadosContrato(req.body));
    await contrato.save();
    flash(req, 'sucesso', 'Contrato atualizado.');
    res.redirect('/pedidos/' + contrato.pedido);
  } catch (err) {
    erroNaTela(res, err);
    const pedido = await Pedido.findById(contrato.pedido).populate('cliente automovel').lean();
    res.render('contratos/form', { titulo: 'Editar contrato de crédito', pedido, acao: `/contratos/${contrato._id}`, dados: dadosContrato(req.body) });
  }
};

exports.excluir = async (req, res) => {
  const contrato = await carregarDoBanco(req, res);
  if (!contrato) return;
  await contrato.deleteOne();
  flash(req, 'sucesso', 'Contrato excluído.');
  res.redirect('/pedidos/' + contrato.pedido);
};
