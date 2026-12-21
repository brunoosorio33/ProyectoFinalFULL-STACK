
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "No autorizado. Debes iniciar sesión.",
            });
        }

        const token = authHeader.split(" ")[1];

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Token inválido o expirado.",
            });
        }

        const usuario = await User.findById(decoded.id)
            .select("role active");

        if (!usuario || !usuario.active) {
            return res.status(401).json({
                success: false,
                message: "Usuario no encontrado o cuenta desactivada.",
            });
        }

        req.user = {
            id: usuario._id,
            role: usuario.role || "cliente",
        };

        next();
    } catch (error) {
        next(error);
    }
};

export default authMiddleware;
