# ADR-003 — Preservação do histórico de pedidos

## Status
Aceita.

## Contexto

Os preços dos produtos podem sofrer alterações ao longo do tempo. Essas alterações não devem modificar os valores de pedidos antigos.

## Decisão

Preservar os valores registrados nos pedidos no momento de sua realização.

Produtos que já foram utilizados em pedidos antigos devem ser desativados, em vez de removidos de maneira que comprometa o histórico.

## Consequências

- Preservação dos valores históricos.
- Maior confiabilidade dos registros.
- Manutenção do histórico de pedidos.
- Possibilidade de desativar produtos sem comprometer pedidos anteriores.