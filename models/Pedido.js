// Pedido de aluguel e sua avaliação financeira (embutida no próprio pedido).
const { Schema, model } = require('mongoose');

const STATUS = ['Em análise', 'Aprovado', 'Reprovado', 'Cancelado', 'Contrato em execução'];

const avaliacaoSchema = new Schema({
  agente: { type: Schema.Types.ObjectId, ref: 'Agente', required: true },
  data: { type: Date, default: Date.now },
  parecer: { type: String, enum: ['Aprovado', 'Reprovado'], required: true },
  observacao: { type: String, required: [true, 'Informe a observação/justificativa.'], trim: true }
}, { _id: false });

const pedidoSchema = new Schema({
  cliente: { type: Schema.Types.ObjectId, ref: 'Cliente', required: true },
  automovel: { type: Schema.Types.ObjectId, ref: 'Automovel', required: [true, 'Selecione um automóvel.'] },
  dataInicio: { type: Date, required: [true, 'Informe a data de início.'] },
  dataFim: {
    type: Date,
    required: [true, 'Informe a data de fim.'],
    validate: { validator: function (v) { return !this.dataInicio || v >= this.dataInicio; }, message: 'A data de fim não pode ser anterior à de início.' }
  },
  dataCriacao: { type: Date, default: Date.now },
  status: { type: String, enum: STATUS, default: 'Em análise' },
  agente: { type: Schema.Types.ObjectId, ref: 'Agente' }, // agente responsável pela análise
  avaliacao: avaliacaoSchema
});

const Pedido = model('Pedido', pedidoSchema);
Pedido.STATUS = STATUS;
module.exports = Pedido;
