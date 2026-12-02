export class Pergunta {
  constructor(id, enunciado, alternativas, respostaCorreta) {
    this.id = id;
    this.enunciado = enunciado;
    this.alternativas = alternativas;     // textos, na ordem 1..4
    this.respostaCorreta = respostaCorreta; // numero (1..4), igual ao banco
  }
}
