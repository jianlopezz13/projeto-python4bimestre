export class Sala {
  constructor(id, codigo) {
    this.id = id;
    this.codigo = codigo;
    this.status = "waiting"; // waiting | playing | finished
    this.anfitriao = null;   // id do socket do anfitrião
    this.jogadores = new Map(); // socketId -> Jogador
    this.partida = null;
    this.emitir = () => {};  // definido pelo controller
  }

  ranking() {
    return [...this.jogadores.values()].sort((a, b) => b.pontos - a.pontos);
  }

  publico() {
    return {
      codigo: this.codigo,
      status: this.status,
      anfitriao: this.anfitriao,
      jogadores: [...this.jogadores.values()].map((j) => ({ id: j.id, nome: j.nome, pontos: j.pontos })),
    };
  }
}
