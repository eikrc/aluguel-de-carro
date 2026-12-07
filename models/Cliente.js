// Cliente: quem solicita aluguéis. Pode ter até 3 vínculos empregatícios/rendimentos.
const { Schema, model } = require('mongoose');

const vinculoSchema = new Schema({
  entidade: { type: String, required: [true, 'Informe a entidade empregadora.'], trim: true },
  rendimento: { type: Number, required: [true, 'Informe o rendimento.'], min: [0, 'Rendimento não pode ser negativo.'] }
}, { _id: false });

const clienteSchema = new Schema({
  nome: { type: String, required: [true, 'Nome é obrigatório.'], trim: true },
  cpf: { type: String, required: [true, 'CPF é obrigatório.'], unique: true, match: [/^\d{11}$/, 'CPF deve ter 11 dígitos.'] },
  rg: { type: String, required: [true, 'RG é obrigatório.'], trim: true },
  endereco: { type: String, required: [true, 'Endereço é obrigatório.'], trim: true },
  profissao: { type: String, required: [true, 'Profissão é obrigatória.'], trim: true },
  vinculos: {
    type: [vinculoSchema],
    validate: { validator: (v) => v.length <= 3, message: 'Um cliente pode ter no máximo 3 vínculos de empregador/rendimento.' }
  }
});

module.exports = model('Cliente', clienteSchema);
