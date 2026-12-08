
function interpretarEspecificacoes(dados) {
  if (dados == null) {
    return [];
  }

  // Quando já recebe um array, utiliza os objetos.
  if (Array.isArray(dados)) {
    return dados;
  }

  if (typeof dados !== 'string') {
    return [];
  }

  const texto = dados.trim();

  if (!texto) {
    return [];
  }

  // Primeiro tenta interpretar como JSON.
  try {
    const resultado = JSON.parse(texto);

    if (Array.isArray(resultado)) {
      return resultado;
    }
  } catch (erro) {
    // Se não for JSON, continua como texto.
  }

  // Separa as características por linha.
  return texto
    .split('\n')
    .map(linha => {
      const separador = linha.indexOf(':');

      if (separador === -1) {
        return null;
      }

      return {
        caracteristica: linha.slice(0, separador).trim(),
        valor: linha.slice(separador + 1).trim()
      };
    })
    .filter(item =>
      item &&
      item.caracteristica &&
      item.valor
    );
}

function apresentarDetalhes(linhas) {
  const produto = linhas[0];

  return {
    id_produto: produto.id_produto,
    nome: produto.nome,
    categoria: produto.categoria,
    preco: produto.preco,

    descricao: produto.descricao ?? null,
    data_validade: produto.data_validade ?? null,

    disponivel: Number(produto.estoque) > 0,

    especificacoes: interpretarEspecificacoes(
      produto.especificacao
    )
  };
}

module.exports = {
  apresentarDetalhes
};
