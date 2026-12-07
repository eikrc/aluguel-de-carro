# Revisão do enunciado (duas leituras)

**Leitura 1 – extração:** listei todos os "deverá/poderá/obrigatoriamente" do enunciado.
**Leitura 2 – conferência:** para cada item, verifiquei no código onde é atendido e corrigi o que estava solto.

## Requisitos técnicos (seção 2)

| Requisito | Status | Onde |
|---|---|---|
| Java ou Node.js | ✅ Node.js | `package.json` |
| Aplicação web | ✅ | `server.js`, `views/` |
| Arquitetura MVC | ✅ | `models/`, `views/`, `controllers/` |
| MongoDB | ✅ | `config/db.js`, `models/` |
| Código no GitHub | ⏳ **ação sua** | Criar repositório e dar `git push` |
| UML no repositório | ✅ | `docs/uml/` |
| README no template do professor | ✅ | `README.md` reescrito seguindo as seções do template; preencha demo online, prints e (opcional) LinkedIn/e-mail |

## Perfis e acesso (seção 3)

| Requisito | Status | Onde |
|---|---|---|
| Perfis Cliente e Agente | ✅ | `Usuario.perfil` |
| Acesso exige cadastro prévio | ✅ | `exigirLogin` |
| Perfil determina operações | ✅ | `exigirPerfil` + checagens nos controllers |
| Painel admin | ➖ opcional, não feito | — |

## Funcionalidades (seção 4)

| Item | Status | Observação |
|---|---|---|
| 4.1 CRUD de clientes com todos os campos | ✅ | Criar = cadastro público; ver `DOCUMENTACAO.md` §5 |
| Até 3 vínculos | ✅ | Validador no model |
| 4.2 CRUD de automóveis com todos os campos | ✅ | |
| Proprietário cliente/empresa/banco | ✅ | `refPath` |
| 4.3 Cadastro de agentes (nome, CNPJ, endereço, tipo) | ✅ | Dados mínimos documentados em `Agente.js` |
| 4.4 Pedidos: criar, consultar, editar, cancelar (próprios) | ✅ | Editar só "Em análise" |
| Pedido com cliente, automóvel, período, criação, status, agente | ✅ | `Pedido.js` |
| Cliente vê status/histórico | ✅ | "Meus pedidos" |
| 4.5 Agente consulta pendentes | ✅ | Menu "Pendentes" (filtro) |
| Avaliação com agente, data, parecer, observação | ✅ | |
| Status atualizado após avaliação | ✅ | |
| 5 status sugeridos | ✅ | Sem status adicionais |
| 4.6 Contrato de crédito opcional, com banco e dados | ✅ | |

## Regras de negócio (seção 5)

Todas as 9 regras estão mapeadas na tabela da seção 4 de `DOCUMENTACAO.md`. A última ("alterações refletidas nos diagramas") depende de **você manter** os diagramas atualizados se mudar o código.

## Sprints (seção 6)

| Sprint | Entregas | Status |
|---|---|---|
| 1 | Casos de uso, histórias de usuário, classes, pacotes | ✅ `docs/uml/sprint1.md`, `docs/historias-de-usuario.md` |
| 2 | Diagramas revisados, componentes, CRUD de clientes, MongoDB, MVC | ✅ `docs/uml/sprint2.md` + código |
| 3 | Protótipo completo + repositório organizado | ✅ código + `docs/uml/sprint3.md` |

⚠️ **Atenção honesta:** o enunciado fala em "diagramas revisados conforme o *feedback recebido*". Os diagramas das Sprints 1 e 2 que criei representam a evolução **natural do modelo** (do domínio puro até a versão com usuários/MVC), mas não incorporam feedback real do professor. Se você receber feedback, ajuste e registre.

## Entregáveis finais (seção 7) e apresentação (seção 8)

| Item | Status |
|---|---|
| Código-fonte, instruções, tecnologias | ✅ `README.md`, `DOCUMENTACAO.md` |
| UML finais e evidência de evolução | ✅ `docs/uml/sprint1–3.md` |
| Dados de exemplo | ✅ `npm run seed` |
| Funcionalidades e pendências | ✅ `README.md` |
| Roteiro de apresentação | ✅ `DOCUMENTACAO.md` §6 |

## Verificações técnicas feitas

- `node --check` em todos os `.js`: sem erros de sintaxe.
- Script estático: toda `view` chamada por `render()` existe, todo `include` EJS existe e todo `require` relativo resolve.
- **Não testado:** execução real com MongoDB (sem banco/internet no ambiente de criação). Rode o roteiro de teste da `DOCUMENTACAO.md` §6.
