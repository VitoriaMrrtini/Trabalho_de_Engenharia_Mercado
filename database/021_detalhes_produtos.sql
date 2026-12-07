-- Selecione no DBeaver o MESMO banco configurado no backend antes de executar.
-- Migração aditiva e reexecutável. Não execute mercado.sql/mercado_backup.sql,
-- que recriam tabelas e removem dados.
SET @descricao_existe = (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'PRODUTO' AND COLUMN_NAME = 'descricao'
);
SET @sql_descricao = IF(@descricao_existe = 0,
  'ALTER TABLE PRODUTO ADD COLUMN descricao TEXT NULL', 'SELECT 1');
PREPARE migracao_descricao FROM @sql_descricao;
EXECUTE migracao_descricao;
DEALLOCATE PREPARE migracao_descricao;

CREATE TABLE IF NOT EXISTS PRODUTO_ESPECIFICACAO (
  ID_especificacao INT AUTO_INCREMENT PRIMARY KEY,
  ID_produto INT NOT NULL,
  caracteristica VARCHAR(100) NOT NULL,
  valor VARCHAR(255) NOT NULL,
  CONSTRAINT fk_especificacao_produto
    FOREIGN KEY (ID_produto) REFERENCES PRODUTO(ID_produto)
) ENGINE=InnoDB;
