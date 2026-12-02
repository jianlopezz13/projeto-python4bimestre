import db from "../banco/db.js"

export class PartidaRepository {
    async criar(idsala) {
        const [resultado] = await db.execute(`INSERT INTO partidas (idsala) VALUES (?)`, [idsala])
        return resultado.insertId
    }

    async registrarResposta(idpartida, idusuario, idpergunta, numero, acertou) {
        const comando = `INSERT INTO respostas (idpartida, idusuario, idpergunta, alternativaescolhida, acertou) VALUES (?, ?, ?, ?, ?)`
        await db.execute(comando, [idpartida, idusuario, idpergunta, numero, acertou ? 1 : 0])
    }

    async finalizar(idpartida, vencedorid) {
        const comando = `UPDATE partidas SET status = 'finished', vencedorid = ? WHERE id = ?`
        await db.execute(comando, [vencedorid ?? null, idpartida])
    }
}
