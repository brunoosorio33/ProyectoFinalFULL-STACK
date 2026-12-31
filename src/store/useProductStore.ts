
import { create } from "zustand";
import { productService } from "../services/product.service";
import { useAuthStore } from "./useAuthStore";
import type { ProductStore } from "../types/product.types";

const getErrorMessage = (error: unknown): string => {
  if (error instanceof TypeError) {
    return "Error de conexión. Verifica tu acceso a internet o el estado de la API";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Ocurrió un error inesperado al comunicarse con el servidor";
};

const getAuthToken = (): string => {
  const token = useAuthStore.getState().token;

  if (!token) {
    throw new Error("Debes iniciar sesión para realizar esta operación.");
  }

  return token;
};

export const useProductStore = create<ProductStore>()((set) => ({
  products: [],
  selectedProduct: null,
  isLoading: false,
  isMutating: false,
  error: null,

  fetchProducts: async () => {
    set({ isLoading: true, error: null });

    try {
      const products = await productService.getAll();
      set({ products, isLoading: false });
    } catch (error: unknown) {
      set({ error: getErrorMessage(error), isLoading: false });
    }
  },

  addProduct: async (payload) => {
    set({ isMutating: true, error: null });

    try {
      const token = getAuthToken();
      const created = await productService.create(payload, token);

      set((state) => ({
        products: [created, ...state.products],
        isMutating: false,
      }));

      return true;
    } catch (error: unknown) {
      set({ error: getErrorMessage(error), isMutating: false });
      return false;
    }
  },

  updateProduct: async (id, payload) => {
    set({ isMutating: true, error: null });

    try {
      if (!id || typeof id !== "string") {
        throw new Error("Falta el identificador del producto.");
      }

      const token = getAuthToken();
      const updated = await productService.update(id.trim(), payload, token);

      set((state) => ({
        products: state.products.map((item) =>
          item._id === id ? updated : item
        ),
        selectedProduct: null,
        isMutating: false,
      }));

      return true;
    } catch (error: unknown) {
      set({ error: getErrorMessage(error), isMutating: false });
      return false;
    }
  },

  deleteProduct: async (id) => {
    set({ isMutating: true, error: null });

    try {
      const token = getAuthToken();

      await productService.remove(id, token);

      set((state) => ({
        products: state.products.filter((item) => item._id !== id),
        selectedProduct:
          state.selectedProduct?._id === id
            ? null
            : state.selectedProduct,
        isMutating: false,
      }));

      return true;
    } catch (error: unknown) {
      set({ error: getErrorMessage(error), isMutating: false });
      return false;
    }
  },

  setSelectedProduct: (product) =>
    set({ selectedProduct: product, error: null }),

  clearError: () => set({ error: null }),
}));
