# Passo a passo para colocar no ar

Caminho **100% gratuito**: código no **GitHub**, banco no **MongoDB Atlas**, aplicação no **Render**.

> Os planos gratuitos mudam com o tempo. Se alguma tela estiver diferente, siga a ideia do passo.

## Parte 1 — Testar localmente (antes de publicar)

1. Instale o Node.js LTS (https://nodejs.org) e verifique: `node -v`.
2. Na pasta do projeto: `npm install`.
3. Copie `.env.example` para `.env`.
4. Precisa de um MongoDB: instale o MongoDB Community **ou** faça a Parte 3 (Atlas) primeiro e cole a URI no `.env`.
5. `npm run seed` e depois `npm start` → abra http://localhost:3000.
6. Rode o roteiro de teste de `docs/DOCUMENTACAO.md` §6. **Só publique depois que funcionar local.**

## Parte 2 — Subir para o GitHub

1. Em https://github.com/new crie o repositório (ex.: `aluguel-automoveis`). Pode ser público; **não** marque "Add README".
2. Na pasta do projeto:
```bash
git init
git add .
git commit -m "feat: sistema de aluguel de automóveis"
git branch -M main
git remote add origin https://github.com/eikrc/aluguel-automoveis.git
git push -u origin main
```
3. Confira no GitHub que **não** apareceram `.env` nem `node_modules` (o `.gitignore` já os exclui). **Nunca** suba o `.env`: ele terá a senha do banco.
4. Os diagramas Mermaid de `docs/uml/` aparecem desenhados direto no GitHub.

## Parte 3 — Banco na nuvem (MongoDB Atlas)

1. Crie conta em https://www.mongodb.com/atlas e crie um cluster **gratuito (M0)**.
2. **Database Access** → *Add New Database User*: crie usuário e senha (anote; evite símbolos como `@` e `:` na senha, ou será preciso codificá-los na URI).
3. **Network Access** → *Add IP Address* → **Allow access from anywhere (`0.0.0.0/0`)**. É necessário porque o Render gratuito não tem IP fixo. (Trade-off de segurança: o banco só é protegido por usuário/senha; use senha forte.)
4. **Clusters** → *Connect* → *Drivers* → copie a URI, algo como:
   `mongodb+srv://USUARIO:SENHA@cluster0.xxxxx.mongodb.net/aluguel_automoveis?retryWrites=true&w=majority`
   Troque `USUARIO` e `SENHA` e **inclua o nome do banco** (`/aluguel_automoveis`) antes do `?`.
5. **Popular o banco de produção:** o Render gratuito não oferece terminal, então rode o seed **da sua máquina** apontando para o Atlas: coloque a URI do Atlas no `.env` local e execute `npm run seed`. Depois volte o `.env` para o banco local, se quiser.

## Parte 4 — Aplicação na nuvem (Render)

1. Crie conta em https://render.com (pode entrar com o GitHub).
2. **New → Web Service** → conecte o GitHub e escolha o repositório.
3. Configure:
   - **Language/Runtime:** Node
   - **Branch:** `main`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance type:** Free
4. Em **Environment Variables** adicione:
   | Nome | Valor |
   |---|---|
   | `MONGODB_URI` | a URI do Atlas (Parte 3, passo 4) |
   | `SESSION_SECRET` | um texto longo e aleatório (ex.: gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
   Não precisa definir `PORT`: o Render define sozinho e o `server.js` já lê essa variável.
5. Clique em **Create Web Service** e acompanhe os *Logs*. Quando aparecer `Servidor em http://localhost:...` e o status *Live*, abra a URL `https://SEU-APP.onrender.com`.
6. Cole essa URL no README (seção **Links Úteis**) e faça `git push`.

Cada `git push` na `main` faz o Render publicar de novo automaticamente.

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Logs: `Falha ao conectar no MongoDB` | URI errada, senha incorreta ou IP não liberado | Confira a URI (usuário, senha, nome do banco) e o `0.0.0.0/0` no Atlas |
| Primeiro acesso demora ~1 min | Plano gratuito do Render "dorme" após ~15 min sem acesso | Normal; **abra o site uns minutos antes da apresentação** |
| Todos precisam logar de novo | O servidor dormiu/reiniciou e as sessões ficam em memória | Normal neste protótipo (melhoria: `connect-mongo`) |
| Login não funciona após o deploy | Banco de produção vazio | Rode o seed apontando para o Atlas (Parte 3, passo 5) |
| `npm install` falha no Render | Versão antiga do Node | Em Environment adicione `NODE_VERSION` = `22` |

## ⚠️ Segurança antes de divulgar o link

- O **cadastro de agente é público**: qualquer pessoa com o link pode se cadastrar como agente e avaliar pedidos. Para uma demo acadêmica tudo bem; não coloque dados reais de pessoas.
- Se a senha do banco ou o `.env` forem para o GitHub por engano, **troque a senha no Atlas imediatamente** (apagar o arquivo do repositório não remove do histórico).
- As contas do seed têm senha `123456`: apague-as ou troque se o site ficar público por muito tempo.
