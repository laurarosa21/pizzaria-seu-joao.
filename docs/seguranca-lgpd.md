# Segurança da informação e LGPD

## 1. Objetivo

Este documento apresenta os cuidados de segurança e privacidade considerados no desenvolvimento do sistema Pizzaria do Seu João.

## 2. Proteção de informações

O sistema pode armazenar informações relacionadas aos pedidos e ao atendimento dos clientes.

A coleta deve ser limitada às informações necessárias para realizar e acompanhar os pedidos.

## 3. Medidas de segurança

- Utilização de variáveis de ambiente para armazenar credenciais.
- Não publicação do arquivo .env no GitHub.
- Proteção das rotas administrativas por autenticação.
- Validação dos dados recebidos pelo backend.
- Utilização de consultas parametrizadas.
- Utilização de conexão segura com o banco de dados.
- Restrição do acesso às informações administrativas.

## 4. Formas de pagamento

O sistema permite selecionar Pix, dinheiro ou cartão.

A aplicação registra a modalidade escolhida, não devendo armazenar números de cartão, códigos de segurança ou senhas bancárias.

## 5. Controle de acesso

As funcionalidades administrativas devem ser acessadas somente por usuários autorizados.

O token administrativo deve permanecer protegido e não pode ser publicado no repositório.

## 6. Retenção de dados

A equipe deverá definir o período de armazenamento dos pedidos, considerando a finalidade do sistema e as obrigações legais aplicáveis.

Quando os dados não forem mais necessários, deverá ser avaliada sua exclusão ou anonimização, respeitando as exigências legais.

## 7. LGPD

A Lei Geral de Proteção de Dados estabelece regras para o tratamento de dados pessoais.

O projeto considera os princípios de finalidade, necessidade, segurança e transparência.

## 8. Checklist

- [ ] Verificar se o arquivo .env está no .gitignore.
- [ ] Conferir se não existem senhas no repositório.
- [ ] Verificar a autenticação administrativa.
- [ ] Conferir a validação dos dados.
- [ ] Definir o prazo de retenção dos pedidos.
- [ ] Conferir quais informações pessoais são armazenadas.