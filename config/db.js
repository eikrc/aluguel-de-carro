// Conexão com o MongoDB usando Mongoose.
const mongoose = require('mongoose');

module.exports = function conectarBanco() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aluguel_automoveis';
  return mongoose.connect(uri);
};
