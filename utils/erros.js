// Funções auxiliares para mensagens e respostas de erro.

// Converte erros do Mongoose/MongoDB em texto amigável.
function mensagemErro(err) {
  if (err.code === 11000) return 'Já existe um registro com o mesmo valor em: ' + Object.keys(err.keyValue || {}).join(', ') + '.';
  if (err.name === 'ValidationError') return Object.values(err.errors).map((e) => e.message).join(' | ');
  if (err.name === 'CastError') return 'Valor inválido informado.';
  return err.message;
}

// Mensagem que aparece na PRÓXIMA página (usar antes de redirect).
function flash(req, tipo, texto) { req.session.mensagem = { tipo, texto }; }

// Mensagem de erro na página atual (usar antes de render).
function erroNaTela(res, err) { res.locals.mensagem = { tipo: 'erro', texto: typeof err === 'string' ? err : mensagemErro(err) }; }

function negar(req, res, texto) { flash(req, 'erro', texto || 'Você não tem permissão para esta operação.'); return res.redirect('/'); }
function naoEncontrado(res) { return res.status(404).render('erro', { titulo: 'Não encontrado', texto: 'Registro não encontrado.' }); }

module.exports = { mensagemErro, flash, erroNaTela, negar, naoEncontrado };
