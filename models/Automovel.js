// Automóvel. O proprietário é obrigatório e pode ser um Cliente, uma Empresa ou um Banco
// (Empresa e Banco são Agentes). Por isso usamos "refPath": a referência aponta para
// o model indicado em "proprietarioModel".
const { Schema, model } = require('mongoose');

const automovelSchema = new Schema({
  marca: { type: String, required: [true, 'Marca é obrigatória.'], trim: true },
  modelo: { type: String, required: [true, 'Modelo é obrigatório.'], trim: true },
  ano: { type: Number, required: [true, 'Ano é obrigatório.'], min: [1900, 'Ano inválido.'], max: [2100, 'Ano inválido.'] },
  placa: { type: String, required: [true, 'Placa é obrigatória.'], unique: true, uppercase: true, trim: true },
  identificador: { type: String, required: [true, 'Matrícula/identificador é obrigatório.'], unique: true, trim: true },
  proprietarioModel: { type: String, enum: { values: ['Cliente', 'Agente'], message: 'Selecione o proprietário.' }, required: [true, 'Selecione o proprietário.'] },
  proprietario: { type: Schema.Types.ObjectId, refPath: 'proprietarioModel', required: [true, 'Selecione o proprietário.'] }
});

module.exports = model('Automovel', automovelSchema);
