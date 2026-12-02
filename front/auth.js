async function enviar(evento, rota, erro) {
  evento.preventDefault()
  const resposta = await fetch("/api/" + rota, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(new FormData(evento.target))),
  })
  if (!resposta.ok) return alert(erro)
  localStorage.setItem("usuario", await resposta.text())
  location.href = "menu.html"
}
