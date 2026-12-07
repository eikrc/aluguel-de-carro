# Histórias de usuário

Formato: *Como [perfil], quero [ação], para [benefício].* Critérios de aceite entre parênteses.

## Perfil Cliente

| ID | História |
|---|---|
| HU01 | Como cliente, quero me cadastrar informando nome, CPF, RG, endereço, profissão e até 3 empregadores com rendimentos, para poder usar o sistema. (CPF único; 4º vínculo é recusado) |
| HU02 | Como cliente, quero entrar com e-mail e senha, para acessar minhas informações com segurança. |
| HU03 | Como cliente, quero consultar e editar meu cadastro, para mantê-lo atualizado. |
| HU04 | Como cliente, quero excluir meu cadastro, para encerrar minha participação. (bloqueado se ainda for dono de automóvel) |
| HU05 | Como cliente, quero ver os automóveis cadastrados, para escolher um para alugar. |
| HU06 | Como cliente, quero criar um pedido de aluguel com automóvel e período, para solicitar o aluguel. (nasce "Em análise"; fim ≥ início) |
| HU07 | Como cliente, quero editar meu pedido enquanto estiver em análise, para corrigir datas ou automóvel. |
| HU08 | Como cliente, quero cancelar meu pedido, para desistir do aluguel. (só "Em análise" ou "Aprovado") |
| HU09 | Como cliente, quero consultar a lista e o status dos meus pedidos, para acompanhar a análise. (não vejo pedidos de outros) |

## Perfil Agente (Empresa ou Banco)

| ID | História |
|---|---|
| HU10 | Como agente, quero me cadastrar informando nome, CNPJ, endereço e tipo (Empresa/Banco), para analisar pedidos. |
| HU11 | Como agente, quero cadastrar, editar, consultar e excluir automóveis, informando o proprietário (cliente, empresa ou banco). |
| HU12 | Como agente, quero consultar clientes, para apoiar a análise financeira. |
| HU13 | Como agente, quero listar os pedidos pendentes, para decidir quais analisar. |
| HU14 | Como agente, quero registrar parecer (aprovado/reprovado) com justificativa, para que o pedido seja atualizado. (registra data e agente; só pedidos "Em análise") |
| HU15 | Como agente responsável, quero colocar um pedido aprovado em execução, para iniciar o contrato. (nunca um pedido cancelado) |
| HU16 | Como agente do tipo Banco, quero criar, editar e excluir um contrato de crédito (valor, prazo, situação) para um pedido aprovado. (agente Empresa não consegue) |
| HU17 | Como agente, quero editar/excluir meu próprio cadastro. (bloqueado se há vínculos no histórico) |
