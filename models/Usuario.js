// Usuário de acesso ao sistema. O "perfil" define o que ele pode fazer.
// Cada usuário aponta para um Cliente OU para um Agente.
const { Schema, model } = require('mongoose');

const usuarioSchema = new Schema({
  email: { type: String, required: [true, 'E-mail é obrigatório.'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'E-mail inválido.'] },
  senhaHash: { type: String, required: true },
  perfil: { type: String, enum: ['cliente', 'agente'], required: true },
  cliente: { type: Schema.Types.ObjectId, ref: 'Cliente' },
  agente: { type: Schema.Types.ObjectId, ref: 'Agente' }
});

module.exports = model('Usuario', usuarioSchema);
