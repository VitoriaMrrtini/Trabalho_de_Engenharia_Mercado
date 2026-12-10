const elemento = id => document.getElementById(id);
const mensagem = elemento('mensagem');
const detalhes = elemento('detalhes');
const tentarNovamente = elemento('tentarNovamente');
const atualizarProduto = elemento('atualizarProduto');
const id = new URLSearchParams(window.location.search).get('id');
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let carregando = false;

function interpretarEspecificacoes(especificacoes) {
  if (!especificacoes) return [];

  // Se já for um array, utiliza diretamente.
  if (Array.isArray(especificacoes)) {
    return especificacoes;
  }

  // Tenta identificar se o conteúdo é um JSON.
  if (typeof especificacoes === 'string') {
    const texto = especificacoes.trim();

    if (!texto) return [];

    try {
      const dados = JSON.parse(texto);

      if (Array.isArray(dados)) {
        return dados;
      }
    } catch (erro) {
      // Se não for JSON, interpreta como texto comum.
    }

    // Separa cada característica em uma linha.
    return texto.split('\n')
      .map(linha => {
        const separador = linha.indexOf(':');

        if (separador === -1) return null;

        return {
          caracteristica: linha.slice(0, separador).trim(),
          valor: linha.slice(separador + 1).trim()
        };
      })
      .filter(item => item && item.caracteristica && item.valor);
  }

  return [];
}

function apresentarProduto(produto) {
  elemento('nomeProduto').textContent = produto.nome;
  elemento('categoriaProduto').textContent = produto.categoria || 'Sem categoria';
  elemento('precoProduto').textContent = moeda.format(Number(produto.preco));
  elemento('descricaoProduto').textContent = produto.descricao?.trim() || 'Descrição não informada.';

  // A API retorna YYYY-MM-DD: formatar sem converter para Date evita deslocamento de dia.
  elemento('validadeProduto').textContent = produto.data_validade
    ? produto.data_validade.split('-').reverse().join('/')
    : 'Validade não informada.';

  const status = elemento('disponibilidade');
  status.textContent = produto.disponivel ? 'Disponível' : 'Indisponível';
  status.className = produto.disponivel ? 'status disponivel' : 'status indisponivel';

  const lista = elemento('especificacoes');
  lista.replaceChildren();

  const especificacoes = interpretarEspecificacoes(produto.especificacoes);

  for (const especificacao of especificacoes) {
    const caracteristica = document.createElement('dt');
    caracteristica.textContent = especificacao.caracteristica;

    const valor = document.createElement('dd');
    valor.textContent = especificacao.valor;

    lista.append(caracteristica, valor);
  }

  elemento('semEspecificacoes').hidden = especificacoes.length > 0;
  document.title = `${produto.nome} — Mercado Lobato`;
}

async function carregarProduto() {
  if (carregando) return;
  if (!id || !/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
    mensagem.textContent = 'Produto inválido. Volte ao catálogo.';
    detalhes.hidden = true;
    return;
  }
  carregando = true;
  mensagem.textContent = 'Carregando produto...';
  detalhes.hidden = true;
  detalhes.setAttribute('aria-busy', 'true');
  tentarNovamente.hidden = true;
  atualizarProduto.disabled = true;

  try {
    const resposta = await fetch(
  `http://localhost:3000/produtos/${encodeURIComponent(id)}`,
      {
        cache: 'no-store',
        signal: AbortSignal.timeout(15000)
      }
    );
    if (!resposta.ok) {
      if (resposta.status === 404 || resposta.status === 400) {
        mensagem.textContent = resposta.status === 404 ? 'Produto não encontrado.' : 'ID de produto inválido.';
        return;
      }
      throw new Error(`Falha na consulta: ${resposta.status}`);
    }
    const produto = await resposta.json();
    if (!produto || typeof produto.nome !== 'string') {
      throw new Error('Resposta inválida do produto.');
    }
    apresentarProduto(produto);
    detalhes.hidden = false;
    mensagem.textContent = 'Informações atualizadas.';
  } catch (erro) {
    console.error('Erro ao carregar produto:', erro);
    mensagem.textContent = 'Não foi possível carregar o produto. Tente novamente.';
    tentarNovamente.hidden = false;
  } finally {
    carregando = false;
    detalhes.setAttribute('aria-busy', 'false');
    atualizarProduto.disabled = false;
  }
}

tentarNovamente.addEventListener('click', carregarProduto);
atualizarProduto.addEventListener('click', carregarProduto);
carregarProduto();
