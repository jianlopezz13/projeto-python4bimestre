import { Partida } from "../entities/partida.js"

const TEMPO = 20000  // tempo para responder (ms)
const PAUSA = 5000   // tempo mostrando o resultado (ms)
const PERGUNTAS = 10 // perguntas por partida

export class PartidaService {
    constructor(partidaRepo, perguntaRepo, salaRepo) {
        this.partidaRepo = partidaRepo
        this.perguntaRepo = perguntaRepo
        this.salaRepo = salaRepo
    }

    async iniciar(sala) {
        if (sala.status !== "waiting") return
        sala.status = "playing"

        const perguntas = await this.perguntaRepo.sortear(PERGUNTAS)
        const idpartida = await this.partidaRepo.criar(sala.id)
        sala.partida = new Partida(idpartida, perguntas)
        sala.jogadores.forEach((j) => (j.pontos = 0))
        await this.salaRepo.atualizarStatus(sala.id, "playing")

        sala.emitir("sala-atualizada", sala.publico())
        this.proximaPergunta(sala)
    }

    async responder(sala, socketId, numero) {
        const partida = sala.partida
        if (partida.fase !== "pergunta" || partida.respostas.has(socketId)) return

        const acertou = numero === partida.atual.respostaCorreta
        const tempo = Math.min(Date.now() - partida.inicio, TEMPO)
        const pontos = acertou ? Math.round(1000 * (1 - tempo / TEMPO / 2)) : 0 // 1000 -> 500

        partida.respostas.set(socketId, { numero, acertou, pontos })
        sala.emitir("progresso-respostas", { respondidos: partida.respostas.size, total: sala.jogadores.size })

        const jogador = sala.jogadores.get(socketId)
        await this.partidaRepo.registrarResposta(partida.id, jogador.idusuario, partida.atual.id, numero, acertou)

        this.verificarRespostas(sala)
    }

    // Revela antes do tempo se todos já responderam.
    verificarRespostas(sala) {
        const partida = sala.partida
        if (sala.status === "playing" && partida.fase === "pergunta" && partida.respostas.size >= sala.jogadores.size) {
            this.revelar(sala)
        }
    }

    async voltarAoLobby(sala) {
        if (sala.status !== "finished") return
        sala.status = "waiting"
        sala.jogadores.forEach((j) => (j.pontos = 0))
        await this.salaRepo.atualizarStatus(sala.id, "waiting")
        sala.emitir("sala-atualizada", sala.publico())
    }

    cancelar(sala) {
        clearTimeout(sala.partida?.timer)
    }

    proximaPergunta(sala) {
        const partida = sala.partida
        partida.atual = partida.perguntas.shift()
        if (!partida.atual) return this.finalizar(sala)

        partida.fase = "pergunta"
        partida.respostas.clear()
        partida.inicio = Date.now()

        sala.emitir("nova-pergunta", {
            numero: partida.total - partida.perguntas.length,
            total: partida.total,
            tempo: TEMPO,
            enunciado: partida.atual.enunciado,
            alternativas: partida.atual.alternativas,
        })
        partida.timer = setTimeout(() => this.revelar(sala), TEMPO)
    }

    revelar(sala) {
        const partida = sala.partida
        if (partida.fase !== "pergunta") return
        clearTimeout(partida.timer)
        partida.fase = "resultado"

        const contagem = partida.atual.alternativas.map(() => 0)
        for (const [socketId, r] of partida.respostas) {
            contagem[r.numero - 1]++
            const jogador = sala.jogadores.get(socketId) // pode ter saído da sala depois de responder
            if (jogador) jogador.pontos += r.pontos
        }

        sala.emitir("resultado-pergunta", {
            correta: partida.atual.respostaCorreta,
            contagem,
            ranking: sala.ranking().map((j) => {
                const r = partida.respostas.get(j.id)
                return { id: j.id, nome: j.nome, pontos: j.pontos, ganhou: r?.pontos ?? 0, acertou: Boolean(r?.acertou), respondeu: Boolean(r) }
            }),
        })

        partida.timer = setTimeout(() => this.proximaPergunta(sala), PAUSA)
    }

    async finalizar(sala) {
        sala.status = "finished"
        const ranking = sala.ranking()

        sala.emitir("fim-partida", { ranking: ranking.map(({ id, nome, pontos }) => ({ id, nome, pontos })) })
        sala.emitir("sala-atualizada", sala.publico())

        await this.partidaRepo.finalizar(sala.partida.id, ranking[0]?.idusuario)
        await this.salaRepo.atualizarStatus(sala.id, "finished")
    }
}
