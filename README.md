<!-- README seguindo o template do Prof. Aramuni -->

---

# 🚗 Sistema Web de Aluguel de Automóveis 👨‍💻

> [!NOTE]
> Aplicação web que organiza pedidos de aluguel de automóveis: **clientes** solicitam e acompanham pedidos; **agentes** (empresas ou bancos) analisam financeiramente, aprovam ou reprovam e concedem crédito.

---

## 🚧 Status do Projeto

![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge) ![Node.js](https://img.shields.io/badge/Node.js-18+-007ec6?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Express](https://img.shields.io/badge/Express-5-007ec6?style=for-the-badge&logo=express&logoColor=white) ![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-007ec6?style=for-the-badge&logo=mongodb&logoColor=white) ![EJS](https://img.shields.io/badge/EJS-3-007ec6?style=for-the-badge)

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Pendências e Limitações](#-pendências-e-limitações)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Agradecimentos](#-agradecimentos)

---

## 🔗 Links Úteis
* 🌐 **Demo Online:** [_preencher com o link do Render após o deploy_](https://aluguel-de-carro.onrender.com/) (ver [`docs/DEPLOY.md`](docs/DEPLOY.md))
* 📖 **Documentação técnica:** [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md)
* ✅ **Requisitos × implementação:** [`docs/REVISAO.md`](docs/REVISAO.md)
* 📐 **Modelos UML:** [`docs/uml/`](docs/uml/)

---

## 📝 Sobre o Projeto

Projeto acadêmico de Engenharia de Software (PUC Minas), desenvolvido em **3 sprints** (modelagem UML + protótipo funcional). Ele simula o fluxo de uma locadora que depende de análise financeira: o cliente pede um automóvel por um período, um agente (empresa ou banco) avalia o pedido e, se for banco, pode conceder um contrato de crédito. O projeto atende a cenários reais de gestão de aluguéis e serve para praticar MVC, persistência em MongoDB e coerência entre modelagem e código.

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação com perfis:** cadastro e login de Cliente e Agente; senhas com hash (bcrypt).
- 👤 **Clientes:** consultar, editar e excluir; até 3 vínculos empregatícios com rendimento.
- 🚘 **Automóveis:** CRUD (agentes); proprietário pode ser cliente, empresa ou banco.
- 🏢 **Agentes:** Empresa ou Banco, com CNPJ e endereço.
- 📄 **Pedidos de aluguel:** criar, consultar, editar (em análise) e cancelar; acompanhamento de status.
- 💰 **Avaliação financeira:** parecer aprovado/reprovado com justificativa, registrando agente e data.
- 🏦 **Contrato de crédito (opcional):** criado apenas por agente do tipo Banco.
- 🔁 **Status:** Em análise, Aprovado, Reprovado, Cancelado, Contrato em execução.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end
* **Templates:** EJS 3 (renderização no servidor)
* **Linguagem:** HTML, CSS puro e JavaScript mínimo
### 🖥️ Back-end
* **Runtime:** Node.js 18+ · **Framework:** Express 5
* **Banco de Dados:** MongoDB · **ODM:** Mongoose 8
* **Autenticação:** express-session + bcryptjs
* **Configuração:** dotenv
### ⚙️ Infraestrutura
* **Versionamento:** Git/GitHub · **Cloud:** MongoDB Atlas (banco) + Render (aplicação)

O porquê de cada escolha está em [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).

---

## 🏗 Arquitetura

**MVC** em monólito: o navegador faz requisições ao Express, que direciona para um *controller*; o controller aplica as regras de negócio usando os *models* (Mongoose/MongoDB) e devolve uma *view* (EJS).

```mermaid
flowchart LR
  Nav[Navegador] -->|HTTP| Rotas[routes] --> MW[middlewares/auth] --> Ctrl[controllers]
  Ctrl --> Models[models · Mongoose] -->|driver| DB[(MongoDB)]
  Ctrl --> Views[views · EJS] --> Nav
```

Decisões importantes: avaliação financeira embutida no pedido; proprietário do automóvel por referência polimórfica (`refPath`); regras críticas (máx. 3 vínculos, contrato só por Banco) também validadas nos *models*. Limitações na seção [Pendências](#-pendências-e-limitações).

Diagramas UML completos (casos de uso, classes, pacotes, componentes) por sprint:

| Sprint | Arquivo |
|---|---|
| 1 — Modelagem inicial | [`docs/uml/sprint1.md`](docs/uml/sprint1.md) |
| 2 — Revisão + componentes | [`docs/uml/sprint2.md`](docs/uml/sprint2.md) |
| 3 — Versão final | [`docs/uml/sprint3.md`](docs/uml/sprint3.md) |
| Histórias de usuário | [`docs/historias-de-usuario.md`](docs/historias-de-usuario.md) |

---

## 🔧 Instalação e Execução

### Pré-requisitos
* **Node.js** LTS (v18 ou superior) e **npm**
* **MongoDB** local **ou** uma conta gratuita no MongoDB Atlas

### 🔑 Variáveis de Ambiente

Copie `.env.example` para `.env`:

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `PORT` | Porta do servidor (o Render define sozinho) | `3000` |
| `MONGODB_URI` | URI de conexão do MongoDB | `mongodb://127.0.0.1:27017/aluguel_automoveis` |
| `SESSION_SECRET` | Texto longo e aleatório que protege a sessão | `troque-este-segredo` |

### Instalação de dependências
```bash
npm install
```

### Inicialização do banco de dados (dados de exemplo)
```bash
npm run seed   # ATENÇÃO: apaga os dados existentes
```
Usuários do seed (senha `123456`): `ana@exemplo.com`, `bruno@exemplo.com` (clientes); `banco@exemplo.com`, `empresa@exemplo.com` (agentes).

### Como executar
```bash
npm start      # http://localhost:3000
npm run dev    # reinicia automaticamente ao salvar arquivos
```

---

## 🚀 Deploy

Passo a passo completo (GitHub → MongoDB Atlas → Render) em [`docs/DEPLOY.md`](docs/DEPLOY.md). Resumo:

1. Subir o código para o GitHub.
2. Criar um cluster gratuito no MongoDB Atlas e copiar a URI.
3. Criar um *Web Service* no Render ligado ao repositório (`npm install` / `npm start`) com as variáveis `MONGODB_URI` e `SESSION_SECRET`.

---

## 📂 Estrutura de Pastas

```
.
├── server.js                # 🚪 Ponto de entrada (Express, sessão, rotas)
├── package.json             # 📦 Dependências e scripts
├── .env.example             # 🧩 Modelo das variáveis de ambiente
├── .gitignore               # 🧹 Ignora node_modules e .env
├── README.md                # 📘 Este documento
├── /config                  # 🔧 Conexão com o MongoDB
├── /models                  # 🧬 Schemas Mongoose (Usuario, Cliente, Agente, Automovel, Pedido, ContratoCredito)
├── /controllers             # 🎮 Regras de negócio por assunto
├── /routes                  # 🛣️ Mapa URL → controller
├── /middlewares             # 🛡️ Login e perfil
├── /utils                   # 🛠️ Mensagens de erro e tratamento de formulários
├── /views                   # 🖼️ Páginas EJS (+ /partials)
├── /public/css              # 🎨 Estilos
├── /seeds                   # 🌱 Dados de exemplo
└── /docs                    # 📚 Documentação, UML, histórias, deploy, revisão
```

---

## 🎥 Demonstração

_Adicione prints/GIFs em `docs/img/` e referencie aqui (ex.: login, lista de pedidos, avaliação financeira)._

| Tela | Captura |
| :---: | :---: |
| **Login** | _print aqui_ |
| **Meus pedidos (cliente)** | _print aqui_ |
| **Avaliação financeira (agente)** | _print aqui_ |

---

## ⚠️ Pendências e Limitações

- Cadastro de agente é público (não há painel administrativo, dispensado pelo enunciado).
- Sessão em memória: no plano gratuito do Render, o servidor "dorme" após inatividade e os logins são perdidos.
- Sem proteção CSRF; CPF/CNPJ validados só pela quantidade de dígitos.
- Sem verificação de conflito de datas entre pedidos do mesmo automóvel.
- Sem testes automatizados (testes manuais em [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md) §6).

---

## 🧪 Testes

Testes manuais, seguindo o roteiro da seção 6 de [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md) (fluxo cliente → agente → banco).

---

## 🔗 Documentações utilizadas

* 📖 [Express](https://expressjs.com/) · [Mongoose](https://mongoosejs.com/docs/) · [EJS](https://ejs.co/)
* 📖 [MongoDB Atlas](https://www.mongodb.com/docs/atlas/) · [Render – Node/Express](https://render.com/docs)
* 📖 [Mermaid](https://mermaid.js.org/) (diagramas UML em texto)

---

## 👥 Autores

| 👤 Nome | :octocat: GitHub |
|---------|-----------------|
| Erick | [eikrc](https://github.com/eikrc) |

---

## 🙏 Agradecimentos

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/) — pelo apoio institucional e estrutura acadêmica.
* [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni) — pelo enunciado, pelo template de README e pelos ensinamentos.
