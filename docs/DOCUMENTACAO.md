# Documentação técnica — Sistema Web de Aluguel de Automóveis

Este documento explica **cada tecnologia e cada arquivo** do projeto: o que é, em que linguagem está e **por que foi escolhido**. A ideia é que você consiga explicar o sistema inteiro na apresentação.

---

## 1. Visão geral

O sistema é uma aplicação web em que:

- **Clientes** se cadastram, criam pedidos de aluguel de automóveis, acompanham o status e cancelam seus próprios pedidos.
- **Agentes** (uma **Empresa** ou um **Banco**) analisam financeiramente os pedidos (aprovam ou reprovam), cadastram automóveis e, se forem Banco, concedem contratos de crédito.

### Como o MVC funciona aqui

MVC separa o código em três responsabilidades:

| Camada | Pasta | Papel | Exemplo |
|---|---|---|---|
| **Model** | `models/` | Estrutura dos dados e validações; conversa com o MongoDB | `Pedido.js` define que status só pode ser um dos 5 valores |
| **View** | `views/` | HTML que o usuário vê | `pedidos/lista.ejs` mostra a tabela de pedidos |
| **Controller** | `controllers/` | Recebe a requisição, aplica as regras de negócio, escolhe a view | `pedidoController.avaliar` valida e muda o status |

O caminho de uma requisição: **Navegador → Rota (`routes/index.js`) → Controller → Model (MongoDB) → Controller → View (EJS) → HTML de volta ao navegador.**

---

## 2. Tecnologias e por que foram escolhidas

| Tecnologia | O que é | Por que usar neste projeto |
|---|---|---|
| **JavaScript (Node.js ≥ 18)** | Linguagem + ambiente para rodar JS no servidor | O enunciado permite Java **ou** Node.js. Node foi escolhido por ser mais enxuto (menos arquivos de configuração), usar uma só linguagem no projeto inteiro e combinar bem com MongoDB (que guarda dados em formato parecido com JSON). |
| **Express 5** | Framework web para Node | Cria rotas e servidor com pouco código. A versão 5 já trata erros de funções `async` sozinha, o que evita `try/catch` repetido nas rotas. |
| **MongoDB** | Banco de dados NoSQL (documentos) | **Exigido pelo enunciado.** Guarda cada registro como um documento; os vínculos de emprego do cliente ficam *dentro* do documento do cliente, o que combina com o limite de 3 vínculos. |
| **Mongoose 8** | Biblioteca que modela e valida dados do MongoDB | Permite definir *schemas* (campos, tipos, obrigatoriedade, únicos) e validações em um só lugar (os models). É a camada Model do MVC. |
| **EJS** | Template engine (HTML com trechos de JS) | Gera as páginas no servidor. É simples: parece HTML comum com `<%= variavel %>`. Evita ter que montar um front-end separado (React etc.), mantendo o projeto simples. |
| **express-session** | Gerenciador de sessão por cookie | Mantém o usuário logado entre as páginas. Guardamos na sessão: id, e-mail, perfil, nome e ids de cliente/agente. |
| **bcryptjs** | Criptografia de senha (hash) | Senhas **nunca** são salvas em texto puro. O bcrypt gera um hash com "sal"; só dá para comparar, não desfazer. (Dica para quem gosta de cibersegurança: esse é o motivo de um vazamento do banco não revelar as senhas.) |
| **dotenv** | Lê variáveis do arquivo `.env` | Mantém porta, endereço do banco e segredo da sessão fora do código (e fora do GitHub). |
| **CSS puro** | Estilo visual | Um único arquivo simples; sem frameworks para não aumentar a complexidade. |
| **Mermaid (em Markdown)** | Diagramas escritos como texto | O GitHub desenha os diagramas UML automaticamente a partir do `.md`, então os modelos ficam **versionados no repositório**, como o enunciado pede. |

---

## 3. Arquivo por arquivo

### Raiz do projeto

| Arquivo | Linguagem | O que faz / por quê |
|---|---|---|
| `package.json` | JSON | Lista as dependências e scripts (`npm start`, `npm run dev`, `npm run seed`). É o "RG" de qualquer projeto Node: com ele, `npm install` baixa tudo. |
| `server.js` | JavaScript | **Ponto de entrada.** Cria o app Express, configura EJS, leitura de formulários, arquivos estáticos e sessão; define variáveis globais das views (usuário logado, mensagens, formatadores de data e moeda); registra as rotas; trata 404/erros; conecta ao MongoDB e sobe o servidor. |
| `.env.example` | texto | Modelo do `.env`. Você copia para `.env` e ajusta. Fica no GitHub; o `.env` real não. |
| `.gitignore` | texto | Impede de enviar `node_modules/` e `.env` ao GitHub (pesado e sigiloso, respectivamente). |
| `README.md` | Markdown | Visão do projeto, instalação, execução, funcionalidades e pendências (exigido nos entregáveis). |

### `config/`

| Arquivo | O que faz / por quê |
|---|---|
| `db.js` | Abre a conexão com o MongoDB usando `MONGODB_URI`. Isolado em arquivo próprio para o `server.js` e o `seed.js` reutilizarem. |

### `models/` — camada Model (Mongoose)

| Arquivo | Representa | Pontos importantes |
|---|---|---|
| `Usuario.js` | Credencial de acesso | Guarda e-mail único, **hash** da senha e `perfil` (`cliente` ou `agente`). Aponta para um `Cliente` ou um `Agente`. Atende: *"cada usuário deve possuir um perfil"*. |
| `Cliente.js` | Cliente | Nome, CPF (11 dígitos, único), RG, endereço, profissão e `vinculos` (entidade + rendimento). Um validador impede **mais de 3 vínculos**. |
| `Agente.js` | Empresa ou Banco | Nome, CNPJ (14 dígitos, único), endereço e `tipo` (só `Empresa` ou `Banco`). |
| `Automovel.js` | Automóvel | Marca, modelo, ano, placa e identificador (únicos). O proprietário usa `refPath`: um campo guarda **qual model** (`Cliente` ou `Agente`) e outro o **id**. Assim o proprietário pode ser cliente, empresa ou banco, e é **obrigatório**. |
| `Pedido.js` | Pedido de aluguel | Cliente, automóvel, período, data de criação, status (5 valores), agente responsável e a **avaliação financeira** embutida (agente, data, parecer, observação). Valida que a data de fim não é anterior à de início. |
| `ContratoCredito.js` | Contrato de crédito | Ligado a **um** pedido (índice único), com banco, valor, prazo e situação. Um validador assíncrono confirma que o agente é do tipo **Banco**. |

> **Por que a avaliação fica dentro do Pedido?** Cada pedido tem no máximo uma avaliação e ela nunca existe sem o pedido. Embutir deixa o modelo mais simples (menos coleções e menos consultas).

### `utils/`

| Arquivo | O que faz / por quê |
|---|---|
| `erros.js` | Traduz erros técnicos do Mongoose em mensagens legíveis; `flash` (mensagem na próxima página, usada antes de redirecionar); `erroNaTela` (mensagem na página atual); `negar` e `naoEncontrado` (respostas padrão). Evita repetir isso em todo controller. |
| `formularios.js` | Converte os dados crus dos formulários em objetos para os models (remove pontos do CPF/CNPJ, monta a lista de vínculos ignorando linhas vazias). |

### `middlewares/`

| Arquivo | O que faz / por quê |
|---|---|
| `auth.js` | `exigirLogin` bloqueia quem não está logado; `exigirPerfil('agente'|'cliente')` bloqueia quem tem o perfil errado. Atende: *"apenas usuários cadastrados podem utilizar o sistema"* e *"apenas agentes realizam avaliações"*. Um *middleware* é uma função que roda **antes** do controller. |

### `routes/`

| Arquivo | O que faz / por quê |
|---|---|
| `index.js` | Mapa de URLs → controllers. Primeiro as rotas públicas (login e cadastros), depois `router.use(exigirLogin)` protege tudo que vem abaixo. Rotas fixas (`/pedidos/novo`) vêm **antes** das com parâmetro (`/pedidos/:id`) para não serem confundidas. Usa só `GET` e `POST` porque formulários HTML não enviam `PUT/DELETE`; por isso existem URLs como `/clientes/:id/excluir`. |

### `controllers/` — camada Controller

| Arquivo | Responsabilidade |
|---|---|
| `authController.js` | Login (compara senha com bcrypt e preenche a sessão), logout e cadastro público de cliente e de agente. Se a criação do usuário falhar, desfaz o cliente/agente criado (não deixa registro "órfão"). |
| `homeController.js` | Página inicial com atalhos conforme o perfil. |
| `clienteController.js` | Consultar, editar e excluir clientes. Cliente só mexe no próprio cadastro; agente em qualquer um. Não exclui cliente que ainda é dono de automóvel (regra do proprietário obrigatório); ao excluir, remove também seus pedidos, contratos e usuário. |
| `agenteController.js` | Listar, editar e excluir agentes (cada agente só altera o próprio cadastro). Não exclui agente com automóveis, avaliações ou contratos, para preservar o histórico. |
| `automovelController.js` | CRUD de automóveis (consulta para todos; criar/editar/excluir só agentes). Não exclui automóvel que tem pedidos. |
| `pedidoController.js` | **Coração do sistema.** Criar/editar/consultar/cancelar pedidos (cliente), avaliar (agente) e colocar em execução. Concentra as regras de status. |
| `contratoController.js` | Criar, editar e excluir contrato de crédito (apenas Banco; só para pedido aprovado ou em execução). |

### `views/` — camada View (EJS)

| Arquivo(s) | Função |
|---|---|
| `partials/header.ejs`, `footer.ejs` | Cabeçalho (menu muda conforme o perfil), mensagens de erro/sucesso e fechamento do HTML. Reaproveitados por todas as páginas (evita repetição). |
| `partials/campos-cliente.ejs`, `campos-agente.ejs` | Campos de formulário compartilhados entre **cadastro** e **edição**. |
| `login.ejs`, `cadastro-cliente.ejs`, `cadastro-agente.ejs`, `home.ejs`, `erro.ejs` | Páginas gerais. |
| `clientes/` (`lista`, `detalhe`, `form`) | Telas de clientes. |
| `agentes/` (`lista`, `form`) | Telas de agentes. |
| `automoveis/` (`lista`, `form`) | Telas de automóveis; o formulário tem um `<select>` com clientes, empresas e bancos para escolher o proprietário. |
| `pedidos/` (`lista`, `form`, `detalhe`) | Telas de pedidos; a lista tem filtro por status (usado pelo agente para ver pendentes) e o detalhe mostra botões diferentes para cliente e agente. |
| `contratos/form.ejs` | Formulário do contrato de crédito. |

> O EJS **escapa** o HTML automaticamente em `<%= %>`, o que protege contra XSS (injeção de script) nos textos digitados pelos usuários.

### `public/` e `seeds/`

| Arquivo | O que faz / por quê |
|---|---|
| `public/css/style.css` | Estilo único, responsivo e sem dependências. |
| `seeds/seed.js` | Apaga o banco e cria dados de exemplo (2 agentes, 2 clientes, 3 automóveis e 3 pedidos em status diferentes, 1 contrato). Atende o entregável *"dados de exemplo ou instruções para popular o banco"*. |

### `docs/`

| Arquivo | Conteúdo |
|---|---|
| `DOCUMENTACAO.md` | Este documento. |
| `DEPLOY.md` | Passo a passo para publicar (GitHub, MongoDB Atlas, Render). |
| `REVISAO.md` | Checklist de cada requisito do enunciado → onde foi atendido (as duas leituras). |
| `historias-de-usuario.md` | Histórias de usuário de cliente e agente. |
| `uml/sprint1.md`, `sprint2.md`, `sprint3.md` | Diagramas de cada sprint (casos de uso, classes, pacotes, componentes). |

---

## 4. Regras de negócio → onde estão implementadas

| Regra | Onde |
|---|---|
| Só usuários cadastrados usam o sistema | `middlewares/auth.js` (`exigirLogin`) + `routes/index.js` |
| Cliente só mexe nos próprios pedidos | `pedidoController` (`ehDono`) e filtro em `listar` |
| Pedido cancelado não pode ser aprovado nem executado | `pedidoController.avaliar` (exige "Em análise") e `executar` (exige "Aprovado") |
| Só agentes avaliam | `exigirPerfil('agente')` nas rotas de avaliação |
| Avaliação registra o agente | `pedidoController.avaliar` grava `avaliacao.agente` e `pedido.agente` |
| Máximo 3 vínculos | Validador em `models/Cliente.js` (+ 3 linhas no formulário) |
| Contrato só por agente Banco | Validador em `models/ContratoCredito.js` + checagem em `contratoController` |
| Automóvel tem proprietário | `required` em `models/Automovel.js` + bloqueios de exclusão |
| Diagramas refletem o código | `docs/uml/sprint3.md` |

### Fluxo de status do pedido

```
Em análise ──(agente aprova)──▶ Aprovado ──(agente responsável confirma)──▶ Contrato em execução
    │                              │
    ├──(agente reprova)──▶ Reprovado
    └──(cliente cancela)─▶ Cancelado ◀──(cliente cancela, se ainda Aprovado)
```

---

## 5. Decisões de projeto, simplificações e limitações

Registradas aqui porque o enunciado pede que limitações fiquem claras:

1. **Cadastro de agentes é público.** Não há painel administrativo (o enunciado dispensa), então qualquer um pode se cadastrar como agente. Num sistema real isso seria restrito a administradores.
2. **Cliente é criado no cadastro público.** Como todo cliente precisa de e-mail/senha, "cadastrar" cliente = autocadastro. O agente consulta, edita e exclui.
3. **Cliente só edita pedido "Em análise"** (decisão nossa; depois da análise o pedido não deve mudar). Pode cancelar enquanto "Em análise" ou "Aprovado".
4. **Quem põe o contrato em execução** é o agente que analisou o pedido; o **contrato de crédito** pode ser criado por qualquer agente Banco.
5. **Sessão em memória** (padrão do express-session): ao reiniciar o servidor, todos precisam logar de novo. Para produção usaria-se `connect-mongo`.
6. **Sem proteção CSRF e sem limite de tentativas de login.** Suficiente para protótipo acadêmico; seriam os primeiros itens a adicionar em produção.
7. **CPF/CNPJ** validam apenas o número de dígitos, não o dígito verificador.
8. **Não há verificação de conflito de datas** (dois pedidos para o mesmo carro no mesmo período): o enunciado não pede.
9. O projeto **não foi executado contra um MongoDB real** durante a criação (o ambiente não tinha banco nem internet); foram feitas checagens de sintaxe e de referências entre arquivos. Faça o teste manual do roteiro abaixo ao rodar na sua máquina.

---

## 6. Como rodar

```bash
npm install
cp .env.example .env      # ajuste MONGODB_URI se precisar
npm run seed              # (opcional) dados de exemplo — apaga o banco!
npm start                 # http://localhost:3000
```

Logins do seed (senha `123456`): `ana@exemplo.com` e `bruno@exemplo.com` (clientes); `banco@exemplo.com` e `empresa@exemplo.com` (agentes).

### Roteiro de teste manual (e de apresentação)

1. Entrar como **ana** → "Novo pedido" → criar pedido (aparece **Em análise**).
2. Tentar abrir um pedido de **bruno** pela URL → bloqueado (regra: só os próprios).
3. Entrar como **empresa** → "Pendentes" → abrir pedido da Ana → avaliar **Aprovado** com justificativa → status muda.
4. Entrar como **banco** → abrir pedido aprovado → "Criar contrato de crédito". Tentar com a **empresa**: não aparece o botão (regra do Banco).
5. Voltar como **ana** → cancelar um pedido "Em análise" → depois, como agente, ver que **não há** botão de avaliar nele (cancelado não é aprovado).
6. Como agente, em "Automóveis", cadastrar um carro escolhendo proprietário (cliente/empresa/banco) e tentar excluir um carro que tem pedidos → bloqueado.
7. Como cliente, editar o cadastro e tentar colocar 4 vínculos (o formulário tem 3; para provar a regra no model, cite o validador de `Cliente.js`).

### Sugestão de ordem para apresentar

1. Problema e requisitos → 2. Diagramas (casos de uso → classes → pacotes → componentes) → 3. Arquitetura MVC (mostrar uma requisição percorrendo rota → controller → model → view) → 4. Demo (roteiro acima) → 5. Comparar modelo inicial × final (`docs/uml/sprint1.md` × `sprint3.md`) → 6. Limitações e decisões (seção 5).
