import { UsuarioRepository } from "../repositories/usuarioRepository.js"
import { UsuarioService } from "../services/usuarioService.js"

const usuarioRepository = new UsuarioRepository()
const usuarioService = new UsuarioService(usuarioRepository)

export const cadastro = async(req, res) => {
    try{
        const { nome, email, senha } = req.body
        const usuario = await usuarioService.cadastrar(nome, email, senha)
        return res.status(200).json(usuario)
    }
    catch(err){
       return res.status(err.status || 500).json({ message: err.message || "Erro interno do servidor" })
    }
}

export const login = async(req, res) => {
    try{
        const { email, senha } = req.body
        const usuario = await usuarioService.login(email, senha)
        return res.status(200).json(usuario)
    }
    catch(err){
       return res.status(err.status || 500).json({ message: err.message || "Erro interno do servidor" })
    }
}
