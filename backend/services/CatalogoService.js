const ErroAplicacao = require('./ErroAplicacao');

class CatalogoService {
  constructor(pool) {
    this.pool = pool;
  }

  async listar() {
    const [produtos] = await this.pool.query(`
      SELECT
        p.id_produto,
        p.nome,
        p.preco,
        p.estoque,
        p.data_validade,
        c.nome AS categoria
      FROM PRODUTO p
      LEFT JOIN CATEGORIA_PRODUTO c
        ON c.id_categoria = p.id_categoria
    `);

    return produtos;
  }

  async buscarDetalhes(idTexto) {
    if (
      !/^[1-9]\d*$/.test(String(idTexto)) ||
      Number(idTexto) > 2147483647
    ) {
      throw new ErroAplicacao(
        400,
        'ID de produto inválido.'
      );
    }

    const [linhas] = await this.pool.execute(
      `
      SELECT
        p.ID_produto AS id_produto,
        p.nome,
        p.preco,
        p.estoque,
        p.especificacao AS especificacao,

        DATE_FORMAT(
          p.data_validade,
          '%Y-%m-%d'
        ) AS data_validade,

        c.nome AS categoria

      FROM PRODUTO p

      LEFT JOIN CATEGORIA_PRODUTO c
        ON c.ID_categoria = p.ID_categoria

      WHERE p.ID_produto = ?
    `,
      [Number(idTexto)]
    );

    if (linhas.length === 0) {
      throw new ErroAplicacao(
        404,
        'Produto não encontrado.'
      );
    }

    return linhas;
  }
}

module.exports = CatalogoService;