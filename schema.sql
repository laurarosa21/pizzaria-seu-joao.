
CREATE TABLE IF NOT EXISTS sabores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL UNIQUE,
    disponivel BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS precos (
    sabor_id INT NOT NULL,
    tamanho ENUM('P', 'M', 'G') NOT NULL,
    valor_centavos INT NOT NULL,
    PRIMARY KEY (sabor_id, tamanho),
    FOREIGN KEY (sabor_id) REFERENCES sabores(id),
    CHECK (valor_centavos >= 0)
);

CREATE TABLE IF NOT EXISTS configuracoes (
    id INT PRIMARY KEY,
    taxa_entrega_centavos INT NOT NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_cliente VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    tipo ENUM('entrega', 'retirada') NOT NULL,
    endereco VARCHAR(255),
    taxa_entrega_centavos INT NOT NULL DEFAULT 0,
    total_centavos INT NOT NULL,
    status ENUM('novo', 'em_preparo', 'pronto', 'entregue', 'retirado')
        NOT NULL DEFAULT 'novo',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS itens_pedido (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    sabor_id INT NOT NULL,
    tamanho ENUM('P', 'M', 'G') NOT NULL,
    quantidade INT NOT NULL,
    preco_unitario_centavos INT NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (sabor_id) REFERENCES sabores(id),
    CHECK (quantidade > 0)
);
