export class Jogador {
  constructor(id, idusuario, nome) {
    this.id = id;               // id do socket
    this.idusuario = idusuario; // id na tabela usuarios
    this.nome = nome;
    this.pontos = 0;
  }
}
