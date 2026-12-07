# História #21 — Especificação dos produtos

Base verificada: commit b56d58a5f90c144fc2cc71fc5375fd4e1cb1ead2 do repositório Trabalho_de_Engenharia_Mercado. As alterações são locais e não foram enviadas ao GitHub.

## Arquivos

| Arquivo | Mudança |
|---|---|
| database/migrations/021_detalhes_produtos.sql | Acrescenta descricao e a tabela PRODUTO_ESPECIFICACAO sem apagar dados; permite reexecução |
| backend/produtos-detalhes.js | Handler de GET /produtos/:id com validação, consulta parametrizada e erros 400/404/500 |
| backend/server.js | Registra o handler e serve /frontend pelo Express |
| frontend/js/pagina_produto.js | Adiciona Ver detalhes aos cards; consulta catálogo por /produtos na mesma origem |
| frontend/css/pagina_inicial.css | Estilo do link de detalhes |
| frontend/detalhes_produto.html | Estrutura da nova página |
| frontend/js/detalhes_produto.js | Lê o ID na URL, consulta API, apresenta dados e permite atualizar/tentar novamente |
| frontend/css/detalhes_produto.css | Layout responsivo da página de detalhes |
| backend/test/*.test.js | Testes de rota e apresentação com dependências simuladas |

## Aplicar

1. Faça backup do banco e copie os arquivos deste pacote para os mesmos caminhos na raiz do seu projeto. O pacote contém apenas os arquivos criados/alterados e este guia, não é um projeto independente. Preserve .env, ca.pem, db.js e package.json já existentes.
2. Abra uma conexão no DBeaver, selecione o banco configurado em DB_NAME e execute o script database/migrations/021_detalhes_produtos.sql completo (modo Executar script). Confira o resultado de SELECT DATABASE() antes de rodar. A migração é aditiva. Não use mercado.sql nem mercado_backup.sql para atualizar um banco existente: esses scripts contêm DROP TABLE.
3. Verifique os registros com SELECT ID_produto, nome, descricao, preco, estoque, data_validade FROM PRODUTO. A estrutura foi conferida nos scripts versionados; o banco remoto não foi acessado.
4. No backend, execute npm install se ainda não instalou as dependências; depois npm start. A funcionalidade não acrescenta dependências. Mantenha os valores de conexão e o certificado exigidos por db.js.
5. Abra http://localhost:3000/frontend/pagina_produto.html. Clique em Ver detalhes. Nesta configuração o frontend deve ser aberto pelo Express, não pelo Live Server: as novas requisições usam caminhos relativos da mesma origem.

## Onde e como mudar manualmente

Se preferir não substituir os arquivos existentes, aplique o patch entregue ou faça estas alterações:

Em backend/server.js, imediatamente depois de app.use(express.json()):

```js
app.use('/frontend', express.static(path.join(__dirname, '../frontend')));
app.get('/produtos/:id', require('./produtos-detalhes')(pool));
```

Express, path e pool já estão importados no arquivo atual. A rota é pública, assim como /produtos.

Na função criarCard(produto) de frontend/js/pagina_produto.js, antes de card.append(...):

```js
const linkDetalhes = document.createElement('a');
linkDetalhes.className = 'link-detalhes';
linkDetalhes.textContent = 'Ver detalhes';
linkDetalhes.setAttribute('aria-label', `Ver detalhes de ${produto.nome}`);
linkDetalhes.href = `detalhes_produto.html?id=${encodeURIComponent(produto.id_produto)}`;
```

Acrescente linkDetalhes ao final dos argumentos de card.append. A busca por categoria e os controles atuais de carrinho continuam no arquivo.

Em carregarProdutos(), troque fetch('http://localhost:3000/produtos', ...) por fetch('/produtos', ...). Abra a página em /frontend pelo servidor Node para que API e página usem a mesma origem.

Acrescente os estilos .link-detalhes ao fim de frontend/css/pagina_inicial.css. Os demais arquivos são novos e devem ser copiados inteiros.

## Cadastrar descrição e características

Execute primeiro:

```sql
SELECT ID_produto, nome FROM PRODUTO;
```

Escolha um produto existente. Exemplo ilustrativo para o ID 15 — substitua pelo ID correto:

```sql
UPDATE PRODUTO
SET descricao = 'Arroz branco para o preparo de refeições.'
WHERE ID_produto = 15;

INSERT INTO PRODUTO_ESPECIFICACAO (ID_produto, caracteristica, valor)
VALUES (15, 'Peso', '1 kg'), (15, 'Tipo', 'Branco');
```

Faça commit se necessário. INSERT novamente acrescenta novas linhas; para corrigir uma característica existente, use UPDATE pelo ID_especificacao. Descrição é um campo do produto; especificações são características opcionais e variáveis.

## Comportamento

- O link abre detalhes_produto.html?id=ID, inclusive para itens indisponíveis.
- A API lê produto, categoria e especificações em uma única consulta com LEFT JOIN; ausência de categoria/especificações não elimina o produto.
- Nome, descrição, preço, validade, disponibilidade e características são renderizados como texto. A validade é formatada sem conversão de fuso horário.
- Estoque maior que zero significa Disponível. A validade é exibida separadamente; esta história não acrescenta uma regra de bloqueio de produto vencido.
- Descrição/validade/especificações ausentes geram mensagens específicas; não aparecem null/undefined.
- Abrir, recarregar ou clicar em Atualizar informações executa nova consulta. Cache-Control: no-store na API e cache: no-store no fetch evitam reutilizar a resposta HTTP em cache. Não há atualização automática com a página parada.
- O botão de compra permanece no catálogo; a nova tela permite conhecer o produto antes de voltar e adicioná-lo à lista. Não altera estoque nem carrinho.
- 400: ID inválido; 404: inexistente; 500: falha de consulta; falha de rede permite Tentar novamente. Não mostra dados antigos como atuais quando a atualização falha.

## Testes

Na pasta backend:

```bash
node --test test/*.test.js
```

11 testes passaram: entrada inválida, produto inexistente, consulta parametrizada, agrupamento de características, campos ausentes, preço/estoque atualizados, erro de banco sem detalhes internos, renderização como texto, validade e estados da interface. Banco e DOM simulados; não comprovam migração/SQL no MySQL real nem aparência no navegador.

Validação manual no seu ambiente:

1. Compare nome, preço e demais campos da página com o DBeaver.
2. Cadastre características e confira todos os pares nome/valor.
3. Abra um produto sem campos opcionais e confirme as mensagens.
4. Altere preço e estoque, faça commit e clique em Atualizar informações.
5. Confira produto sem estoque e acesso com ID inválido/inexistente.
6. Confira filtro por categoria, busca e controles de carrinho no catálogo.
7. Abra a tela em desktop e celular e navegue pelos links e botões com teclado.
