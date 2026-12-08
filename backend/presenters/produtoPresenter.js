function apresentarDetalhes(linhas) {
  const produto = linhas[0];

  return {
    id_produto: produto.id_produto,
    nome: produto.nome,
    descricao: produto.descricao,
    categoria: produto.categoria,
    preco: produto.preco,
    data_validade: produto.data_validade,

    disponivel: Number(produto.estoque) > 0,

    especificacoes: linhas
      .filter(linha => linha.id_especificacao != null)
      .map(linha => ({
        caracteristica: linha.caracteristica,
        valor: linha.valor
      }))
  };
}

module.exports = {
  apresentarDetalhes
};