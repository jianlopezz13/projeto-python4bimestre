import db from "../banco/db.js"

export class UsuarioRepository {
    async criar(nome, email, senha) {
        const comando = `INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)`
        const [resultado] = await db.execute(comando, [nome, email, senha])
        return resultado.insertId
    }

    async buscarPorLogin(email, senha) {
        const busca = `SELECT id, nome FROM usuarios WHERE email = ? AND senha = ?`
        const [linhas] = await db.execute(busca, [email, senha])
        return linhas[0] || null
    }

    async buscarPorId(id) {
        const busca = `SELECT id, nome FROM usuarios WHERE id = ?`
        const [linhas] = await db.execute(busca, [id])
        return linhas[0] || null
    }
}
