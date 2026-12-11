# ADR-002 — Autenticação administrativa

## Status
Aceita.

## Contexto

O sistema possui funcionalidades administrativas que não devem estar disponíveis para qualquer visitante.

## Decisão

Proteger as rotas administrativas utilizando autenticação por token.

O token é configurado por variável de ambiente e enviado nas requisições administrativas.

## Consequências

- Maior controle de acesso.
- Proteção das operações administrativas.
- Necessidade de manter o token em segredo.
- Necessidade de validar a autenticação no backend.