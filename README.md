# Trabalho de Engenharia - Mercado

O projeto consiste em uma vitrine online para um mercado. A vitrine tem o intuito de ser intuitiva para seus usuários, permitindo a pesquisa e visualização dos produtos, a criação de listas de compras e o gerenciamento de uma conta.

# O que foi utilizado:

- JavaScript
- HTML
- CSS
- MySQL
- Node.js
- Express

# Como executar o código:

Para executar o projeto, é necessário ter instalado:

- Node.js
- MySQL
- Git

## Clonar o repositório:

O comando a seguir deve ser utilizado no terminal:

```bash
git clone https://github.com/VitoriaMrrtini/Trabalho_de_Engenharia_Mercado.git
```

## Garanta que esteja na pasta do projeto!

Caso não esteja, utilize:

```bash
cd Trabalho_de_Engenharia_Mercado
```

## É preciso configurar os arquivos CA e .env

Para ter acesso ao banco de dados, é necessário configurar o certificado CA (`ca.pem`), utilizado para validar o certificado do servidor na conexão SSL.

Além disso, é necessário criar e configurar o arquivo `.env`, que possibilita a conexão com o banco de dados.

Exemplo:

```env
DB_HOST=seu_host
DB_PORT=3306
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DB_NAME=MERCADO
PORT=3000
```

## Conectando ao banco e iniciando o servidor

O backend é executado utilizando Node.js, com Express para gerenciar as rotas e as requisições da aplicação.

Para iniciar o servidor, execute:

```bash
cd backend
npm install
node index.js
```

Após a inicialização, o servidor estará disponível na porta 3000.

## Abrindo o site

Para acessar o site, abra a pasta `frontend` por meio do Visual Studio Code.

Em seguida, utilize a extensão **Live Server** para abrir o arquivo `login.html`, permitindo acessar e utilizar a aplicação pelo navegador.

# Como realizar os testes:
```bash
cd backend
```
## Teste unitário
```bash
node --test
```

## Teste de Sistema
```bash
npm run test:e2e
```

## Aviso!

O funcionamento do site depende de uma conexão ativa com o banco de dados. Portanto, certifique-se de que o banco esteja disponível antes de acessar a aplicação.

Além disso, mantenha o terminal responsável pela execução do backend aberto durante toda a utilização do site, pois ele é necessário para manter a comunicação entre o frontend e o banco de dados.
