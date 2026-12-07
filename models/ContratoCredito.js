// Contrato de crédito (opcional) ligado a um pedido. Só pode ser concedido por um Agente do tipo Banco.
const { Schema, model, models } = require('mongoose');

const contratoSchema = new Schema({
  pedido: { type: Schema.Types.ObjectId, ref: 'Pedido', required: true, unique: true }, // 1 contrato por pedido
  banco: {
    type: Schema.Types.ObjectId, ref: 'Agente', required: true,
    validate: {
      validator: async (id) => { const a = await models.Agente.findById(id); return !!a && a.tipo === 'Banco'; },
      message: 'O contrato de crédito deve ser concedido por um agente do tipo Banco.'
    }
  },
  valorFinanciado: { type: Number, required: [true, 'Informe o valor financiado.'], min: [0.01, 'Valor financiado deve ser maior que zero.'] },
  prazoMeses: { type: Number, required: [true, 'Informe o prazo em meses.'], min: [1, 'Prazo mínimo é 1 mês.'] },
  situacao: { type: String, enum: ['Ativo', 'Quitado', 'Cancelado'], default: 'Ativo' }
});

module.exports = model('ContratoCredito', contratoSchema);
