export class Partida {
  constructor(id, perguntas) {
    this.id = id;
    this.perguntas = perguntas;      // perguntas que ainda faltam
    this.total = perguntas.length;
    this.atual = null;               // pergunta em andamento
    this.fase = "inicio";            // inicio | pergunta | resultado
    this.respostas = new Map();      // socketId -> { numero, acertou, pontos }
    this.inicio = 0;
    this.timer = null;
  }
}
