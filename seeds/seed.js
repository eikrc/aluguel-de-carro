// Popula o banco com dados de exemplo. ATENÇÃO: apaga os dados atuais! Uso: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const conectar = require('../config/db');
const Usuario = require('../models/Usuario');
const Cliente = require('../models/Cliente');
const Agente = require('../models/Agente');
const Automovel = require('../models/Automovel');
const Pedido = require('../models/Pedido');
const ContratoCredito = require('../models/ContratoCredito');

(async () => {
  await conectar();
  await Promise.all([Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito].map((m) => m.deleteMany({})));
  const senhaHash = await bcrypt.hash('123456', 10);

  const banco = await Agente.create({ nome: 'Banco Exemplo', cnpj: '11111111000111', endereco: 'Av. Central, 100', tipo: 'Banco' });
  const empresa = await Agente.create({ nome: 'Locadora Exemplo', cnpj: '22222222000122', endereco: 'Rua das Flores, 50', tipo: 'Empresa' });
  await Usuario.create([
    { email: 'banco@exemplo.com', senhaHash, perfil: 'agente', agente: banco._id },
    { email: 'empresa@exemplo.com', senhaHash, perfil: 'agente', agente: empresa._id }
  ]);

  const ana = await Cliente.create({ nome: 'Ana Souza', cpf: '12345678901', rg: 'MG1234567', endereco: 'Rua A, 10', profissao: 'Professora', vinculos: [{ entidade: 'Escola X', rendimento: 4500 }, { entidade: 'Curso Y', rendimento: 1200 }] });
  const bruno = await Cliente.create({ nome: 'Bruno Lima', cpf: '98765432100', rg: 'MG7654321', endereco: 'Rua B, 20', profissao: 'Engenheiro', vinculos: [{ entidade: 'Empresa Z', rendimento: 9000 }] });
  await Usuario.create([
    { email: 'ana@exemplo.com', senhaHash, perfil: 'cliente', cliente: ana._id },
    { email: 'bruno@exemplo.com', senhaHash, perfil: 'cliente', cliente: bruno._id }
  ]);

  const [civic, onix, mobi] = await Automovel.create([
    { marca: 'Honda', modelo: 'Civic', ano: 2022, placa: 'ABC1D23', identificador: 'REN-0001', proprietarioModel: 'Agente', proprietario: empresa._id },
    { marca: 'Chevrolet', modelo: 'Onix', ano: 2021, placa: 'DEF4G56', identificador: 'REN-0002', proprietarioModel: 'Agente', proprietario: banco._id },
    { marca: 'Fiat', modelo: 'Mobi', ano: 2020, placa: 'HIJ7K89', identificador: 'REN-0003', proprietarioModel: 'Cliente', proprietario: bruno._id }
  ]);

  await Pedido.create({ cliente: ana._id, automovel: civic._id, dataInicio: '2026-12-10', dataFim: '2026-12-20' }); // Em análise
  const aprovado = await Pedido.create({ cliente: ana._id, automovel: onix._id, dataInicio: '2026-12-15', dataFim: '2026-12-30', status: 'Aprovado', agente: banco._id, avaliacao: { agente: banco._id, parecer: 'Aprovado', observacao: 'Renda compatível.' } });
  await Pedido.create({ cliente: bruno._id, automovel: civic._id, dataInicio: '2027-01-05', dataFim: '2027-01-10', status: 'Reprovado', agente: empresa._id, avaliacao: { agente: empresa._id, parecer: 'Reprovado', observacao: 'Renda insuficiente.' } });
  await ContratoCredito.create({ pedido: aprovado._id, banco: banco._id, valorFinanciado: 8000, prazoMeses: 12 });

  console.log('Dados de exemplo criados. Logins (senha 123456): banco@exemplo.com, empresa@exemplo.com, ana@exemplo.com, bruno@exemplo.com');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
