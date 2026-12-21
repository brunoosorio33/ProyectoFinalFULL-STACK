
import { create } from "zustand";
import { authService } from "../services/auth.service";
import type { AuthStore } from "../types/auth.types";

const getErrorMessage = (error: unknown): string => {
if (error instanceof TypeError) {
    return "Error de conexión. Comprueba el estado de la API.";
}

if (error instanceof Error) {
    return error.message;
}

return "Ha ocurrido un error inesperado.";
};

export const useAuthStore = create<AuthStore>()((set) => ({
user: null,
token: null,
isAuthenticated: false,
isLoading: false,
error: null,

login: async (credentials) => {
    set({ isLoading: true, error: null });

    try {
    const response = await authService.login(credentials);

    set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
    });

    return true;
    } catch (error: unknown) {
    set({
        error: getErrorMessage(error),
        isLoading: false,
    });

    return false;
    }
},

register: async (credentials) => {
    set({ isLoading: true, error: null });

    try {
    const response = await authService.register(credentials);

    set({
        user: response.user,
        token: response.token,
        isAuthenticated: true,
        isLoading: false,
    });

    return true;
    } catch (error: unknown) {
    set({
        error: getErrorMessage(error),
        isLoading: false,
    });

    return false;
    }
},

logout: () => {
    set({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    });
},

clearError: () => set({ error: null }),
}));
