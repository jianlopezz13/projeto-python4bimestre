import db from "../banco/db.js"

export class SalaRepository {
    async criar(codigo) {
        const comando = `INSERT INTO salas (codigo) VALUES (?)`
        const [resultado] = await db.execute(comando, [codigo])
        return resultado.insertId
    }

    async atualizarStatus(idsala, status) {
        await db.execute(`UPDATE salas SET status = ? WHERE id = ?`, [status, idsala])
    }

    async adicionarJogador(idsala, idusuario) {
        await db.execute(`INSERT IGNORE INTO sala_jogadores (idsala, idusuario) VALUES (?, ?)`, [idsala, idusuario])
    }

    async removerJogador(idsala, idusuario) {
        await db.execute(`DELETE FROM sala_jogadores WHERE idsala = ? AND idusuario = ?`, [idsala, idusuario])
    }
}
