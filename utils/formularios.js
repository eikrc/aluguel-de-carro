// Transforma os dados crus dos formulários HTML em objetos prontos para os models.
const apenasDigitos = (s) => String(s || '').replace(/\D/g, '');

function dadosCliente(b) {
  const entidades = [].concat(b.entidade || []);
  const rendimentos = [].concat(b.rendimento || []);
  const vinculos = [];
  entidades.forEach((e, i) => {
    if (String(e).trim() !== '') vinculos.push({ entidade: String(e).trim(), rendimento: Number(String(rendimentos[i] || '0').replace(',', '.')) });
  });
  return { nome: b.nome, cpf: apenasDigitos(b.cpf), rg: b.rg, endereco: b.endereco, profissao: b.profissao, vinculos };
}

function dadosAgente(b) {
  return { nome: b.nome, cnpj: apenasDigitos(b.cnpj), endereco: b.endereco, tipo: b.tipo };
}

module.exports = { dadosCliente, dadosAgente };
