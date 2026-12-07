// A consulta é pública, assim como GET /produtos.
module.exports = function criarConsultaDetalhes(pool) {
  return async function consultarDetalhes(req, res) {
    res.set('Cache-Control', 'no-store');
    const idTexto = req.params.id;

    if (!/^[1-9]\d*$/.test(idTexto) || Number(idTexto) > 2147483647) {
      return res.status(400).json({ error: 'ID de produto inválido.' });
    }

    try {
      // Uma consulta retorna os dados e características da mesma leitura do banco.
      const [linhas] = await pool.execute(`
        SELECT p.ID_produto AS id_produto, p.nome, p.descricao,
               p.preco, p.estoque,
               DATE_FORMAT(p.data_validade, '%Y-%m-%d') AS data_validade,
               c.nome AS categoria,
               e.ID_especificacao AS id_especificacao,
               e.caracteristica, e.valor
        FROM PRODUTO p
        LEFT JOIN CATEGORIA_PRODUTO c ON c.ID_categoria = p.ID_categoria
        LEFT JOIN PRODUTO_ESPECIFICACAO e ON e.ID_produto = p.ID_produto
        WHERE p.ID_produto = ?
        ORDER BY e.ID_especificacao
      `, [Number(idTexto)]);

      if (linhas.length === 0) {
        return res.status(404).json({ error: 'Produto não encontrado.' });
      }

      const produto = linhas[0];
      return res.json({
        id_produto: produto.id_produto,
        nome: produto.nome,
        descricao: produto.descricao,
        categoria: produto.categoria,
        preco: produto.preco,
        data_validade: produto.data_validade,
        disponivel: Number(produto.estoque) > 0,
        especificacoes: linhas
          .filter(linha => linha.id_especificacao != null)
          .map(linha => ({ caracteristica: linha.caracteristica, valor: linha.valor }))
      });
    } catch (erro) {
      console.error('Erro ao consultar detalhes do produto:', erro);
      return res.status(500).json({ error: 'Não foi possível carregar os detalhes do produto.' });
    }
  };
};
