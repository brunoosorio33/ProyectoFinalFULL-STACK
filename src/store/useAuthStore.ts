import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { authService } from '../services/auth.service';
import type { AuthStore } from '../types/auth.types';

// Centraliza los mensajes de error de autenticación.
const getErrorMessage = (error: unknown): string => {
  if (error instanceof TypeError) {
    return 'Error de conexión. Comprueba el estado de la API.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ha ocurrido un error inesperado.';
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      hasHydrated: false,

      // Inicia sesión y guarda los datos del usuario.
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

      // Registra un usuario y establece su sesión.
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

      // Cierra la sesión y elimina los datos de autenticación.
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      // Limpia los errores mostrados en pantalla.
      clearError: () => set({ error: null }),
    }),
    {
      name: 'archive-coffee-auth',

      // Guarda la sesión entre recargas y aperturas del navegador.
      storage: createJSONStorage(() => localStorage),

      // Solo persiste los datos necesarios para autenticar.
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),

      // Recupera la sesión y comprueba que tenga usuario y token.
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ?? {}) as Partial<AuthStore>;

        const user = persisted.user ?? null;
        const token = persisted.token ?? null;

        return {
          ...currentState,
          ...persisted,
          user,
          token,
          isAuthenticated: Boolean(user && token),
          hasHydrated: true,
        };
      },

      // Evita que la aplicación se quede cargando si falla la recuperación.
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('Error al recuperar la sesión:', error);

          queueMicrotask(() => {
            useAuthStore.setState({
              hasHydrated: true,
              user: null,
              token: null,
              isAuthenticated: false,
            });
          });
        }
      },
    },
  ),
);
