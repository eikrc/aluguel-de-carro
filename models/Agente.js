// Agente: representa uma Empresa ou um Banco. Analisa pedidos e (se banco) concede crédito.
const { Schema, model } = require('mongoose');

const agenteSchema = new Schema({
  nome: { type: String, required: [true, 'Nome é obrigatório.'], trim: true },
  cnpj: { type: String, required: [true, 'CNPJ é obrigatório.'], unique: true, match: [/^\d{14}$/, 'CNPJ deve ter 14 dígitos.'] },
  endereco: { type: String, required: [true, 'Endereço é obrigatório.'], trim: true },
  tipo: { type: String, enum: { values: ['Empresa', 'Banco'], message: 'Tipo deve ser Empresa ou Banco.' }, required: [true, 'Tipo é obrigatório.'] }
});

module.exports = model('Agente', agenteSchema);
