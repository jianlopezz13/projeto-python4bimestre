import db from "../banco/db.js"
import { Pergunta } from "../entities/pergunta.js"

export class PerguntaRepository {
    async sortear(quantidade) {
        // query (e não execute) porque o LIMIT com placeholder dá erro em prepared statement
        const [perguntas] = await db.query(`SELECT id, enunciado, respostacorreta FROM perguntas ORDER BY RAND() LIMIT ?`, [quantidade])

        const resultado = []
        for (const p of perguntas) {
            const [alternativas] = await db.execute(`SELECT texto FROM alternativas WHERE idpergunta = ? ORDER BY numero`, [p.id])
            resultado.push(new Pergunta(p.id, p.enunciado, alternativas.map((a) => a.texto), p.respostacorreta))
        }
        return resultado
    }
}
