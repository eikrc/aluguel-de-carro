# Sprint 2 — Revisão e primeiro incremento

## O que mudou em relação à Sprint 1

| Mudança | Motivo |
|---|---|
| Nova classe **Usuario** (e-mail, senhaHash, perfil) | O enunciado exige cadastro prévio e perfil por usuário; faltava representar a credencial. |
| `Avaliacao` passa a ser **embutida** em `Pedido` | No MongoDB, uma avaliação por pedido combina melhor com documento embutido. |
| Proprietário do automóvel via **referência polimórfica** | Pode ser Cliente, Empresa ou Banco (Empresa e Banco são `Agente`). |
| `tipo` de `Agente` fixado em Empresa/Banco; contrato exige tipo Banco | Regra de negócio explícita. |
| Pacotes ganham a camada **Controllers/Rotas** (MVC) | Arquitetura MVC definida. |
| **Novo:** diagrama de componentes | Pedido da Sprint 2. |

*(Se o professor der feedback sobre a Sprint 1, registre aqui as correções adicionais.)*

## Diagrama de classes (revisado)

```mermaid
classDiagram
  class Usuario { email; senhaHash; perfil }
  class Cliente { nome; cpf; rg; endereco; profissao }
  class Vinculo { entidade; rendimento }
  class Agente { nome; cnpj; endereco; tipo: Empresa|Banco }
  class Automovel { marca; modelo; ano; placa; identificador }
  class Pedido { dataInicio; dataFim; dataCriacao; status }
  class Avaliacao { data; parecer; observacao }
  class ContratoCredito { valorFinanciado; prazoMeses; situacao }
  Usuario "1" --> "0..1" Cliente
  Usuario "1" --> "0..1" Agente
  Cliente "1" *-- "0..3" Vinculo
  Cliente "1" --> "*" Pedido
  Pedido "*" --> "1" Automovel
  Pedido "1" *-- "0..1" Avaliacao
  Avaliacao "*" --> "1" Agente
  Pedido "1" --> "0..1" ContratoCredito
  ContratoCredito "*" --> "1" Agente : tipo Banco
  Automovel "*" --> "1" Cliente : proprietário
  Automovel "*" --> "1" Agente : proprietário
```

## Diagrama de componentes

```mermaid
flowchart LR
  Nav[Navegador] -->|HTTP| Express
  subgraph App[Aplicação Node.js]
    Express[Servidor Express + Sessão]
    Rotas[Rotas] --> Ctrl[Controllers]
    Ctrl --> Models[Models Mongoose]
    Ctrl --> Views[Views EJS]
    MW[Middleware de autenticação] --> Rotas
    Express --> MW
  end
  Models -->|driver| DB[(MongoDB)]
```

## Escopo implementado nesta sprint

CRUD de clientes, persistência no MongoDB e estrutura MVC (ver `controllers/clienteController.js`).
