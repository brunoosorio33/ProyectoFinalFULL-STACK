import express from "express";

import authMiddleware from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminMiddleware.js";

import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
} from "../controllers/userController.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Solo administradores
router.get("/", adminMiddleware, getAllUsers);
router.post("/", adminMiddleware, createUser);
router.delete("/:id", adminMiddleware, deleteUser);

// Administradores y clientes
// El controlador comprobará los permisos correspondientes
router.get("/:id", getUserById);
router.put("/:id", updateUser);

export default router;
