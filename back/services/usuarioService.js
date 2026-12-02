export class UsuarioService {
    constructor(usuarioRepo) {
        this.usuarioRepo = usuarioRepo
    }

    async cadastrar(nome, email, senha) {
        try {
            const id = await this.usuarioRepo.criar(nome, email, senha)
            return { id, nome }
        } catch (err) {
            if (err.code === "ER_DUP_ENTRY") throw Object.assign(new Error("Email já cadastrado"), { status: 409 })
            throw err
        }
    }

    async login(email, senha) {
        const usuario = await this.usuarioRepo.buscarPorLogin(email, senha)
        if (!usuario) throw Object.assign(new Error("Email ou senha incorretos"), { status: 401 })
        return usuario
    }
}
