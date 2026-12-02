import { Router } from "express";
import * as usuarioController from "../controllers/usuarioController.js";

const router = Router();
router.post("/cadastro", usuarioController.cadastro);
router.post("/login", usuarioController.login);

export default router;
