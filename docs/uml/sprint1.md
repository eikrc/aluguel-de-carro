# Sprint 1 — Modelagem inicial

Modelo de **domínio** (ainda sem preocupação com login ou tecnologia). Os diagramas usam Mermaid e aparecem desenhados no GitHub.

## Diagrama de casos de uso

```mermaid
flowchart LR
  C([Cliente]):::ator
  A([Agente]):::ator
  subgraph Sistema de Aluguel de Automóveis
    UC1(Cadastrar-se)
    UC2(Gerenciar meu cadastro)
    UC3(Criar pedido de aluguel)
    UC4(Editar / cancelar pedido)
    UC5(Consultar status dos pedidos)
    UC6(Gerenciar automóveis)
    UC7(Consultar pedidos pendentes)
    UC8(Avaliar financeiramente pedido)
    UC9(Gerenciar contrato de crédito)
  end
  C --- UC1 & UC2 & UC3 & UC4 & UC5
  A --- UC1 & UC6 & UC7 & UC8 & UC9
  classDef ator fill:#fff,stroke:#333;
```

## Histórias de usuário

Ver [`../historias-de-usuario.md`](../historias-de-usuario.md).

## Diagrama de classes (inicial)

```mermaid
classDiagram
  class Cliente { nome; cpf; rg; endereco; profissao }
  class Vinculo { entidade; rendimento }
  class Agente { nome; cnpj; endereco; tipo }
  class Automovel { marca; modelo; ano; placa; identificador }
  class Pedido { dataInicio; dataFim; dataCriacao; status }
  class Avaliacao { data; parecer; observacao }
  class ContratoCredito { valorFinanciado; prazo; situacao }
  Cliente "1" *-- "0..3" Vinculo
  Cliente "1" --> "*" Pedido : solicita
  Pedido "*" --> "1" Automovel
  Pedido "1" --> "0..1" Avaliacao
  Avaliacao "*" --> "1" Agente : realizada por
  Pedido "1" --> "0..1" ContratoCredito
  ContratoCredito "*" --> "1" Agente : banco
  Automovel "*" --> "1" Cliente : proprietário (ou Agente)
```

## Diagrama de pacotes (visão lógica inicial)

```mermaid
flowchart TB
  subgraph Apresentacao[Apresentação]
    Telas
  end
  subgraph Negocio[Negócio]
    Pedidos
    Cadastros
    Credito[Crédito]
  end
  subgraph Dados[Dados]
    Persistencia
  end
  Telas --> Pedidos & Cadastros & Credito
  Pedidos & Cadastros & Credito --> Persistencia
```
