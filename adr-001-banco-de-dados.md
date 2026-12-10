
# ADR 001 - Escolha do banco de dados

## Contexto

O sistema inicialmente armazenava os pedidos apenas
na memória do servidor. Isso fazia com que os dados
fossem perdidos quando o servidor era reiniciado.

## Decisão

Utilizar MySQL como banco de dados relacional,
com execução em um contêiner Docker.

## Justificativa

O MySQL permite armazenar os pedidos de forma
persistente, organizar os dados em tabelas e
estabelecer relacionamentos entre os registros.

## Consequências

- Os pedidos permanecem salvos após reiniciar o servidor.
- É necessário configurar uma conexão com o banco.
- As operações de cadastro utilizam transações.
- Os preços dos produtos são registrados no momento
  da compra para preservar o valor histórico.
