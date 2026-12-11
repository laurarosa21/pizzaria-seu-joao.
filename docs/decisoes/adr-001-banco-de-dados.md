# ADR-001 — Escolha do banco de dados

## Status
Aceita.

## Contexto

O sistema necessita armazenar informações sobre produtos, preços, configurações e pedidos.

## Decisão

Utilizar um banco de dados relacional compatível com MySQL.

No ambiente de produção, foi utilizado o TiDB Cloud.

## Consequências

- Organização dos dados em tabelas.
- Utilização de relacionamentos.
- Persistência das informações.
- Utilização do driver mysql2 no backend.
- Necessidade de configurar credenciais por variáveis de ambiente.