import { Sala } from "../entities/sala.js"
import { Jogador } from "../entities/jogador.js"

export class SalaService {
    constructor(salaRepo, usuarioRepo) {
        this.salaRepo = salaRepo
        this.usuarioRepo = usuarioRepo
        this.salas = new Map() // codigo -> Sala (estado ao vivo, com os sockets conectados)
    }

    async adicionar(sala, socketId, idusuario) {
        const usuario = await this.usuarioRepo.buscarPorId(idusuario)
        sala.jogadores.set(socketId, new Jogador(socketId, idusuario, usuario.nome))
        await this.salaRepo.adicionarJogador(sala.id, idusuario)
    }

    async criar(socketId, idusuario) {
        const codigo = String(Math.floor(Math.random() * 1000000)).padStart(6, "0")
        const sala = new Sala(await this.salaRepo.criar(codigo), codigo)
        sala.anfitriao = socketId
        this.salas.set(codigo, sala)
        await this.adicionar(sala, socketId, idusuario)
        return sala
    }

    async entrar(socketId, idusuario, codigo) {
        const sala = this.salas.get(codigo)
        if (!sala || sala.status !== "waiting") throw new Error("Sala não encontrada ou partida já iniciada.")
        await this.adicionar(sala, socketId, idusuario)
        return sala
    }

    buscarPorSocket(socketId) {
        return [...this.salas.values()].find((s) => s.jogadores.has(socketId))
    }

    // Retorna { sala, vazia } ou undefined se o socket não estava em sala.
    async sair(socketId) {
        const sala = this.buscarPorSocket(socketId)
        if (!sala) return

        const jogador = sala.jogadores.get(socketId)
        sala.jogadores.delete(socketId)
        await this.salaRepo.removerJogador(sala.id, jogador.idusuario)

        const vazia = sala.jogadores.size === 0
        if (vazia) {
            this.salas.delete(sala.codigo)
            await this.salaRepo.atualizarStatus(sala.id, "finished")
        } else if (sala.anfitriao === socketId) {
            sala.anfitriao = sala.jogadores.keys().next().value
        }
        return { sala, vazia }
    }
}
