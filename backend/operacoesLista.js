async function excluirListaProduto(pool, id_cliente) {
    const [resultado] = await pool.execute(
        `DELETE FROM LISTA_PRODUTO WHERE ID_cliente = ?`,
        [id_cliente]
    );

    return resultado.affectedRows;
}

module.exports = {
    excluirListaProduto
};