# Sprint 3 — Modelos finais (coerentes com o código)

## Mudanças em relação à Sprint 2

| Mudança | Motivo |
|---|---|
| Fluxo de status do pedido detalhado | Regras: cancelado não aprova nem executa. |
| `ContratoCredito` com situação (Ativo/Quitado/Cancelado) | Dados definidos para o contrato. |
| Controllers separados por assunto (auth, cliente, agente, automóvel, pedido, contrato) | Reflete a implementação final. |

## Casos de uso (final)

```mermaid
flowchart LR
  C([Cliente]):::ator
  A([Agente Empresa/Banco]):::ator
  B([Agente Banco]):::ator
  subgraph Sistema
    L(Autenticar-se)
    UC1(Cadastrar-se)
    UC2(Consultar / editar / excluir meu cadastro)
    UC3(Criar pedido)
    UC4(Editar pedido em análise)
    UC5(Cancelar pedido)
    UC6(Consultar meus pedidos e status)
    UC7(Consultar automóveis)
    UC8(Cadastrar / editar / excluir automóveis)
    UC9(Consultar clientes)
    UC10(Consultar pedidos pendentes)
    UC11(Avaliar financeiramente)
    UC12(Colocar contrato em execução)
    UC13(Gerenciar contrato de crédito)
  end
  C --- L & UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7
  A --- L & UC1 & UC7 & UC8 & UC9 & UC10 & UC11 & UC12
  B -->|é um| A
  B --- UC13
  classDef ator fill:#fff,stroke:#333;
```

## Diagrama de classes (final)

```mermaid
classDiagram
  class Usuario { +email; +senhaHash; +perfil }
  class Cliente { +nome; +cpf; +rg; +endereco; +profissao }
  class Vinculo { +entidade; +rendimento }
  class Agente { +nome; +cnpj; +endereco; +tipo }
  class Automovel { +marca; +modelo; +ano; +placa; +identificador; +proprietarioModel }
  class Pedido { +dataInicio; +dataFim; +dataCriacao; +status }
  class Avaliacao { +data; +parecer; +observacao }
  class ContratoCredito { +valorFinanciado; +prazoMeses; +situacao }
  Usuario "1" --> "0..1" Cliente
  Usuario "1" --> "0..1" Agente
  Cliente "1" *-- "0..3" Vinculo
  Cliente "1" --> "*" Pedido : solicita
  Pedido "*" --> "1" Automovel
  Pedido "*" --> "0..1" Agente : responsável
  Pedido "1" *-- "0..1" Avaliacao
  Avaliacao "*" --> "1" Agente : realizada por
  Pedido "1" --> "0..1" ContratoCredito
  ContratoCredito "*" --> "1" Agente : concedido por Banco
  Automovel "*" --> "1" Cliente : proprietário (ou)
  Automovel "*" --> "1" Agente : proprietário (ou)
```

## Diagrama de pacotes (final)

```mermaid
flowchart TB
  subgraph config[config]
    db[db.js]
  end
  subgraph routes[routes]
    idx[index.js]
  end
  subgraph middlewares[middlewares]
    auth[auth.js]
  end
  subgraph controllers[controllers]
    ctrls[auth · home · cliente · agente · automovel · pedido · contrato]
  end
  subgraph models[models]
    mdls[Usuario · Cliente · Agente · Automovel · Pedido · ContratoCredito]
  end
  subgraph views[views]
    vws[páginas EJS + partials]
  end
  subgraph utils[utils]
    uts[erros · formularios]
  end
  server[server.js] --> routes & config
  routes --> middlewares & controllers
  controllers --> models & views & utils
  models --> db
```

## Diagrama de componentes (final)

```mermaid
flowchart LR
  Nav[Navegador] -->|HTTP GET/POST| Server[server.js · Express + express-session]
  Server --> Rotas[routes/index.js]
  Rotas --> Auth[middlewares/auth.js]
  Rotas --> Ctrl[controllers/*]
  Ctrl --> Utils[utils/*]
  Ctrl --> Models[models/* · Mongoose]
  Ctrl --> Views[views/* · EJS]
  Views --> CSS[public/css]
  Models -->|driver MongoDB| DB[(MongoDB)]
  Seed[seeds/seed.js] --> Models
```

## Máquina de estados do Pedido

```mermaid
stateDiagram-v2
  [*] --> EmAnalise: cliente cria
  EmAnalise --> Aprovado: agente aprova
  EmAnalise --> Reprovado: agente reprova
  EmAnalise --> Cancelado: cliente cancela
  Aprovado --> Cancelado: cliente cancela
  Aprovado --> ContratoEmExecucao: agente responsável confirma
  Reprovado --> [*]
  Cancelado --> [*]
  ContratoEmExecucao --> [*]
```
