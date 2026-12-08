const ErroAplicacao = require('./ErroAplicacao');

class ListaService {
  constructor(pool) {
    this.pool = pool;
  }

  async salvar(idCliente, idsProdutos, quantidades) {
    if (
      !Array.isArray(idsProdutos) ||
      !Array.isArray(quantidades) ||
      idsProdutos.length === 0 ||
      idsProdutos.length !== quantidades.length
    ) {
      throw new ErroAplicacao(400, 'Dados inválidos.');
    }

    const ids = new Set();

    for (let i = 0; i < idsProdutos.length; i++) {
      const id = Number(idsProdutos[i]);
      const quantidade = Number(quantidades[i]);

      if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isInteger(quantidade) ||
        quantidade <= 0 ||
        ids.has(id)
      ) {
        throw new ErroAplicacao(
          400,
          'Produto ou quantidade inválida.'
        );
      }

      ids.add(id);
    }

    let conexao;
    let transacao = false;

    try {
      conexao = await this.pool.getConnection();

      await conexao.beginTransaction();
      transacao = true;

      const [cliente] = await conexao.execute(
        `
          SELECT ID_cliente
          FROM CLIENTE
          WHERE ID_cliente = ?
        `,
        [idCliente]
      );

      if (cliente.length === 0) {
        throw new ErroAplicacao(
          404,
          'Cliente não encontrado.'
        );
      }

      const [existente] = await conexao.execute(
        `
          SELECT 1
          FROM LISTA_PRODUTO
          WHERE ID_cliente = ?
          LIMIT 1
        `,
        [idCliente]
      );

      if (existente.length > 0) {
        throw new ErroAplicacao(
          409,
          'Você já possui uma lista cadastrada. ' +
          'Exclua a lista atual antes de criar uma nova.'
        );
      }

      for (let i = 0; i < idsProdutos.length; i++) {
        await conexao.execute(
          `
            INSERT INTO LISTA_PRODUTO
              (ID_cliente, ID_prod, quantidade)
            VALUES (?, ?, ?)
          `,
          [
            idCliente,
            Number(idsProdutos[i]),
            Number(quantidades[i])
          ]
        );
      }

      await conexao.commit();
      transacao = false;
    } catch (erro) {
      if (transacao) {
        try {
          await conexao.rollback();
        } catch (falha) {
          console.error(
            'Erro no rollback da lista:',
            falha
          );
        }
      }

      throw erro;
    } finally {
      if (conexao) {
        conexao.release();
      }
    }
  }

  async excluir(idCliente) {
    const [resultado] = await this.pool.execute(
      `
        DELETE FROM LISTA_PRODUTO
        WHERE ID_cliente = ?
      `,
      [idCliente]
    );

    if (resultado.affectedRows === 0) {
      throw new ErroAplicacao(
        404,
        'Nenhuma lista encontrada para excluir.'
      );
    }
  }

  async consultar(idTexto) {
    const id = Number(idTexto);

    if (!Number.isInteger(id) || id <= 0) {
      throw new ErroAplicacao(
        400,
        'ID do cliente inválido.'
      );
    }

    const [lista] = await this.pool.execute(
      `
        SELECT
          LP.ID_cliente,
          LP.ID_prod,
          P.nome,
          P.preco,
          LP.quantidade

        FROM LISTA_PRODUTO LP

        INNER JOIN PRODUTO P
          ON LP.ID_prod = P.ID_produto

        WHERE LP.ID_cliente = ?

        ORDER BY P.nome
      `,
      [id]
    );

    return lista;
  }
}

module.exports = ListaService;