require("dotenv").config();

const pool = require("./db");
const criarApp = require("./server");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = criarApp({
    pool,
    bcrypt,
    jwt
});

const PORTA = process.env.PORT || 3000;

app.listen(PORTA, () => {
    console.log(`Servidor rodando em http://localhost:${PORTA}`);
});