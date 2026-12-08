function apresentarDetalhes(linhas) {
  const produto = linhas[0];

  const especificacao = produto.especificacao == null
    ? ''
    : String(produto.especificacao).trim();

  return {
    id_produto: produto.id_produto,
    nome: produto.nome,
    categoria: produto.categoria,
    preco: produto.preco,
    data_validade: produto.data_validade,

    disponivel: Number(produto.estoque) > 0,

    especificacoes: especificacao
      ? [
          {
            caracteristica: 'Características do produto',
            valor: especificacao
          }
        ]
      : []
  };
}

module.exports = {
  apresentarDetalhes
};