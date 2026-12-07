// Controle de acesso: exige login e perfil.
const { flash } = require('../utils/erros');

function exigirLogin(req, res, next) {
  if (!req.session.usuario) { flash(req, 'erro', 'Faça login para continuar.'); return res.redirect('/login'); }
  next();
}

const exigirPerfil = (perfil) => (req, res, next) => {
  if (req.session.usuario.perfil !== perfil) { flash(req, 'erro', 'Você não tem permissão para esta operação.'); return res.redirect('/'); }
  next();
};

module.exports = { exigirLogin, exigirPerfil };
