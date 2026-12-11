# Pizzaria do Seu João
Sistema web desenvolvido para facilitar o atendimento de uma pizzaria, permitindo visualizar o cardápio, realizar pedidos e gerenciar produtos e vendas.

## Acesso ao sistema

**Site publicado:** https://pizzaria-seu-joao-gc00.onrender.com

**Repositório:** https://github.com/laurarosa21/pizzaria-seu-joao..git

## Tecnologias utilizadas

- HTML
- CSS
- JavaScript
- Node.js
- Express
- MySQL / TiDB Cloud
- Git e GitHub
- Render

## Funcionalidades

### Cardápio
- Exibição dos sabores disponíveis.
- Preços por tamanho: P, M e G.
- Filtro por categorias: tradicionais, especiais e bebidas.
- Carrinho de compras.
- Cálculo do valor total.

### Pedidos
- Escolha entre entrega e retirada.
- Seleção da forma de pagamento: Pix, dinheiro ou cartão.
- Encaminhamento do pedido pelo WhatsApp.

### Painel administrativo
- Cadastro de sabores.
- Edição de produtos e preços.
- Controle de disponibilidade.
- Organização por categorias.
- Configuração da taxa de entrega.
- Relatório diário de vendas.

### Painel da cozinha
- Visualização dos pedidos.
- Acompanhamento do andamento.
- Atualização do status dos pedidos.

## Estrutura do projeto

```text
pizzaria/
├── backend/
│   ├── src/
│   │   ├── database/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── admin.html
│   └── admin.js
├── docs/
└── README.md
```

## Como executar o projeto

### 1. Instalar dependências

```bash
npm --prefix backend install
```

### 2. Configurar variáveis de ambiente

Criar o arquivo `.env` com as configurações de conexão do banco de dados e autenticação administrativa.

Não compartilhar ou publicar senhas e tokens.

### 3. Iniciar o servidor

```bash
npm --prefix backend start
```

### 4. Executar os testes

```bash
npm --prefix backend test
```

## Banco de dados

O sistema utiliza um banco de dados compatível com MySQL, hospedado no TiDB Cloud no ambiente de produção.

As principais tabelas são:

- `sabores`
- `precos`
- `configuracoes`
- `pedidos`
- `itens_pedido`

## Publicação

O sistema está hospedado no Render.

Endereço: https://pizzaria-seu-joao-gc00.onrender.com

## Segurança

- Proteção das rotas administrativas.
- Utilização de variáveis de ambiente.
- Não publicação de credenciais no GitHub.
- Validação dos dados recebidos pelo backend.
- Utilização de consultas parametrizadas.

Mais informações em `docs/seguranca-lgpd.md`.

## Documentação

A documentação complementar está organizada na pasta `docs`, incluindo diário de desenvolvimento, decisões arquiteturais, registro de prompts e relatório reflexivo.
