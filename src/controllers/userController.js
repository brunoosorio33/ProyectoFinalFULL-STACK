
import User from "../models/User.js";
import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

// Escape special characters in search filters.
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET: obtain all users (administrators only).
const getAllUsers = async (req, res, next) => {
    try {
        const filters = {};

        const allowedFilters = ["nombre", "apellidos", "email"];

        for (const field of allowedFilters) {
            if (req.query[field] !== undefined) {
                const value = req.query[field];

                if (typeof value !== "string" || !value.trim()) {
                    return res.status(400).json({
                        success: false,
                        message: `Valor no válido para ${field}`,
                    });
                }

                filters[field] = {
                    $regex: escapeRegex(value.trim()),
                    $options: "i",
                };
            }
        }

        if (req.query.active !== undefined) {
            if (
                req.query.active !== "true" &&
                req.query.active !== "false"
            ) {
                return res.status(400).json({
                    success: false,
                    message: "active debe ser true o false",
                });
            }

            filters.active = req.query.active === "true";
        }

        const users = await User.find(filters).sort({
            fecha_registro: -1,
        });

        return res.status(200).json({
            success: true,
            count: users.length,
            data: users,
        });
    } catch (error) {
        return next(error);
    }
};

// GET: obtain a user by ID.
const getUserById = async (req, res, next) => {
    try {
        const isAdmin = req.user.role === "admin";
        const isOwner = String(req.user.id) === req.params.id;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "No tienes permiso para consultar este usuario.",
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Usuario no encontrado",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        return next(error);
    }
};

// POST: create a user (administrators only).
const createUser = async (req, res, next) => {
    try {
        const {
            email,
            password,
            nombre,
            apellidos,
            telefono,
            direccion_envio,
        } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "El email y la contraseña son obligatorios.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "El formato del email no es válido.",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "La contraseña debe tener al menos 8 caracteres.",
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Este email ya está registrado.",
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const userId = randomUUID();

        const newUser = await User.create({
            _id: userId,
            id: userId,
            email: normalizedEmail,
            password_hash: passwordHash,
            nombre,
            apellidos,
            telefono,
            direccion_envio,
            role: "cliente",
        });

        return res.status(201).json({
            success: true,
            message: "Usuario creado correctamente",
            data: {
                id: newUser._id,
                email: newUser.email,
                nombre: newUser.nombre,
                role: newUser.role,
            },
        });
    } catch (error) {
        return next(error);
    }
};

// PUT: update a user.
const updateUser = async (req, res, next) => {
    try {
        const isAdmin = req.user.role === "admin";
        const isOwner = String(req.user.id) === req.params.id;

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "No tienes permiso para modificar este usuario.",
            });
        }

        const allowedFields = [
            "nombre",
            "apellidos",
            "telefono",
            "direccion_envio",
        ];

        const updatedData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                if (typeof req.body[field] !== "string") {
                    return res.status(400).json({
                        success: false,
                        message: `El campo ${field} debe ser un texto válido.`,
                    });
                }

                updatedData[field] = req.body[field].trim();
            }
        }

        if (Object.keys(updatedData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No hay campos válidos para actualizar.",
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updatedData },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "Usuario no encontrado",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Usuario actualizado correctamente",
            data: updatedUser,
        });
    } catch (error) {
        return next(error);
    }
};

// DELETE: delete a user (administrators only).
const deleteUser = async (req, res, next) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);

        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: "Usuario no encontrado",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Usuario eliminado correctamente",
            data: {
                id: deletedUser._id,
                email: deletedUser.email,
            },
        });
    } catch (error) {
        return next(error);
    }
};

export {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
};
