import { UsuarioRepository } from "../repositories/usuarioRepository.js"
import { SalaRepository } from "../repositories/salaRepository.js"
import { PartidaRepository } from "../repositories/partidaRepository.js"
import { PerguntaRepository } from "../repositories/perguntaRepository.js"
import { SalaService } from "../services/salaService.js"
import { PartidaService } from "../services/partidaService.js"

const usuarioRepository = new UsuarioRepository()
const salaRepository = new SalaRepository()
const partidaRepository = new PartidaRepository()
const perguntaRepository = new PerguntaRepository()
const salaService = new SalaService(salaRepository, usuarioRepository)
const partidaService = new PartidaService(partidaRepository, perguntaRepository, salaRepository)

// try/catch dos eventos: se o último argumento for um callback, devolve { erro } para o front
const tratar = (funcao) => async(...args) => {
    try{
        await funcao(...args)
    }
    catch(err){
        console.error(err)
        const cb = args.at(-1)
        if (typeof cb === "function") cb({ erro: err.message || "Erro interno do servidor" })
    }
}

export const registrarSockets = (io) => {
    io.on("connection", (socket) => {
        const entrouNaSala = (sala) => {
            sala.emitir = (evento, dados) => io.to(sala.codigo).emit(evento, dados)
            socket.join(sala.codigo)
            sala.emitir("sala-atualizada", sala.publico())
        }

        socket.on("criar-sala", tratar(async(idusuario, cb) => {
            const sala = await salaService.criar(socket.id, idusuario)
            entrouNaSala(sala)
            cb({ sala: sala.publico() })
        }))

        socket.on("entrar-sala", tratar(async({ idusuario, codigo }, cb) => {
            const sala = await salaService.entrar(socket.id, idusuario, codigo)
            entrouNaSala(sala)
            cb({ sala: sala.publico() })
        }))

        socket.on("iniciar-partida", tratar(async() => {
            await partidaService.iniciar(salaService.buscarPorSocket(socket.id))
        }))

        socket.on("responder", tratar(async(numero) => {
            await partidaService.responder(salaService.buscarPorSocket(socket.id), socket.id, numero)
        }))

        socket.on("jogar-novamente", tratar(async() => {
            await partidaService.voltarAoLobby(salaService.buscarPorSocket(socket.id))
        }))

        const sair = tratar(async() => {
            const resultado = await salaService.sair(socket.id)
            if (!resultado) return
            socket.leave(resultado.sala.codigo)
            if (resultado.vazia) return partidaService.cancelar(resultado.sala)
            resultado.sala.emitir("sala-atualizada", resultado.sala.publico())
            partidaService.verificarRespostas(resultado.sala)
        })

        socket.on("sair-sala", sair)
        socket.on("disconnect", sair)
    })
}
