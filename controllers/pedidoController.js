// Pedidos de aluguel e avaliação financeira. Aqui ficam as principais regras de negócio.
const Pedido = require('../models/Pedido');
const Automovel = require('../models/Automovel');
const ContratoCredito = require('../models/ContratoCredito');
const { flash, erroNaTela, negar, naoEncontrado } = require('../utils/erros');

const ehAgente = (req) => req.session.usuario.perfil === 'agente';
const ehDono = (req, pedido) => String(pedido.cliente._id || pedido.cliente) === req.session.usuario.clienteId;

function dadosPedido(b) { return { automovel: b.automovel || undefined, dataInicio: b.dataInicio, dataFim: b.dataFim }; }

async function renderForm(res, extras) {
  const automoveis = await Automovel.find().sort('marca modelo').lean();
  res.render('pedidos/form', { automoveis, ...extras });
}

// Cliente vê só os seus pedidos; agente vê todos (e pode filtrar por status, ex.: pendentes)
exports.listar = async (req, res) => {
  const filtro = {};
  if (!ehAgente(req)) filtro.cliente = req.session.usuario.clienteId;
  const statusAtual = Pedido.STATUS.includes(req.query.status) ? req.query.status : '';
  if (statusAtual) filtro.status = statusAtual;
  const pedidos = await Pedido.find(filtro).populate('cliente automovel').sort('-dataCriacao').lean();
  res.render('pedidos/lista', { titulo: 'Pedidos', pedidos, statusAtual, STATUS: Pedido.STATUS });
};

exports.formNovo = (req, res) => renderForm(res, { titulo: 'Novo pedido', acao: '/pedidos', dados: {} });

exports.criar = async (req, res) => {
  try {
    await Pedido.create({ ...dadosPedido(req.body), cliente: req.session.usuario.clienteId }); // status nasce "Em análise"
    flash(req, 'sucesso', 'Pedido criado e enviado para análise.');
    res.redirect('/pedidos');
  } catch (err) {
    erroNaTela(res, err);
    renderForm(res, { titulo: 'Novo pedido', acao: '/pedidos', dados: dadosPedido(req.body) });
  }
};

exports.detalhe = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id).populate('cliente automovel agente avaliacao.agente').lean();
  if (!pedido) return naoEncontrado(res);
  if (!ehAgente(req) && !ehDono(req, pedido)) return negar(req, res, 'Você só pode consultar os seus próprios pedidos.');
  const contrato = await ContratoCredito.findOne({ pedido: pedido._id }).populate('banco').lean();
  res.render('pedidos/detalhe', { titulo: 'Pedido', pedido, contrato });
};

exports.formEditar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id).lean();
  if (!pedido) return naoEncontrado(res);
  if (!ehDono(req, pedido)) return negar(req, res, 'Você só pode editar os seus próprios pedidos.');
  if (pedido.status !== 'Em análise') { flash(req, 'erro', 'Só é possível editar pedidos "Em análise".'); return res.redirect('/pedidos/' + pedido._id); }
  renderForm(res, { titulo: 'Editar pedido', acao: '/pedidos/' + pedido._id, dados: pedido });
};

exports.atualizar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) return naoEncontrado(res);
  if (!ehDono(req, pedido)) return negar(req, res, 'Você só pode editar os seus próprios pedidos.');
  if (pedido.status !== 'Em análise') { flash(req, 'erro', 'Só é possível editar pedidos "Em análise".'); return res.redirect('/pedidos/' + pedido._id); }
  try {
    pedido.set(dadosPedido(req.body));
    await pedido.save();
    flash(req, 'sucesso', 'Pedido atualizado.');
    res.redirect('/pedidos/' + pedido._id);
  } catch (err) {
    erroNaTela(res, err);
    renderForm(res, { titulo: 'Editar pedido', acao: '/pedidos/' + pedido._id, dados: dadosPedido(req.body) });
  }
};

// Cliente cancela o próprio pedido (se ainda não foi reprovado, cancelado ou posto em execução)
exports.cancelar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) return naoEncontrado(res);
  if (!ehDono(req, pedido)) return negar(req, res, 'Você só pode cancelar os seus próprios pedidos.');
  if (!['Em análise', 'Aprovado'].includes(pedido.status)) {
    flash(req, 'erro', `Pedido com status "${pedido.status}" não pode ser cancelado.`);
    return res.redirect('/pedidos/' + pedido._id);
  }
  pedido.status = 'Cancelado';
  await pedido.save();
  flash(req, 'sucesso', 'Pedido cancelado.');
  res.redirect('/pedidos/' + pedido._id);
};

// Agente registra a avaliação financeira -> o status do pedido é atualizado
exports.avaliar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) return naoEncontrado(res);
  // Pedido cancelado (ou já avaliado) não pode ser aprovado: só avalia quem está "Em análise"
  if (pedido.status !== 'Em análise') {
    flash(req, 'erro', `Pedido com status "${pedido.status}" não pode ser avaliado.`);
    return res.redirect('/pedidos/' + pedido._id);
  }
  try {
    pedido.avaliacao = { agente: req.session.usuario.agenteId, data: new Date(), parecer: req.body.parecer, observacao: req.body.observacao };
    pedido.agente = req.session.usuario.agenteId;
    pedido.status = req.body.parecer === 'Aprovado' ? 'Aprovado' : 'Reprovado';
    await pedido.save();
    flash(req, 'sucesso', `Avaliação registrada. Pedido ${pedido.status.toLowerCase()}.`);
  } catch (err) {
    flash(req, 'erro', err.name === 'ValidationError' ? Object.values(err.errors).map((e) => e.message).join(' | ') : err.message);
  }
  res.redirect('/pedidos/' + pedido._id);
};

// Agente responsável confirma a execução do contrato de um pedido aprovado
exports.executar = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id);
  if (!pedido) return naoEncontrado(res);
  if (String(pedido.agente) !== req.session.usuario.agenteId) return negar(req, res, 'Apenas o agente responsável pela análise pode colocar o contrato em execução.');
  if (pedido.status !== 'Aprovado') {
    flash(req, 'erro', `Só pedidos "Aprovado" podem entrar em execução (status atual: "${pedido.status}").`);
    return res.redirect('/pedidos/' + pedido._id);
  }
  pedido.status = 'Contrato em execução';
  await pedido.save();
  flash(req, 'sucesso', 'Contrato colocado em execução.');
  res.redirect('/pedidos/' + pedido._id);
};
