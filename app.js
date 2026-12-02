import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import { Server } from "socket.io";
import usuarioRotas from "./back/routes/usuarioRotas.js";
import { registrarSockets } from "./back/controllers/jogoController.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.get("/", (req, res) => res.redirect("/loginn.html"));
app.use(express.static(path.join(__dirname, "front")));
app.use("/api", usuarioRotas);

registrarSockets(io);

// Evita que um erro de banco derrube o servidor para todos os jogadores.
process.on("unhandledRejection", console.error);

server.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));
