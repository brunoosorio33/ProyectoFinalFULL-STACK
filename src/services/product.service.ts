
import { API_PRODUCTS_URL } from "../data/productFormConfig";
import type { Product, ProductFormValues } from "../types/product.types";

interface ApiResponseWrapper<T> {
  data?: T;
  product?: T;
  products?: T;
  message?: string;
}

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    let serverMessage = `Error HTTP ${response.status}: No se pudo completar la operación`;

    try {
      const errorData = (await response.json()) as {
        message?: string;
        error?: string;
      };

      serverMessage =
        errorData.message ?? errorData.error ?? serverMessage;
    } catch {
      // Se conserva el mensaje HTTP.
    }

    throw new Error(serverMessage);
  }

  return (await response.json()) as T;
};

const getAuthHeaders = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

// Comprobar que el identificador tiene formato ObjectId de MongoDB.
const validateId = (id: string): void => {
  const mongoObjectIdRegex = /^[a-fA-F0-9]{24}$/;

  if (
    typeof id !== "string" ||
    !mongoObjectIdRegex.test(id.trim())
  ) {
    throw new Error(
      `ID de producto no válido para MongoDB: ${id || "vacío"}. Se necesita un ObjectId de 24 caracteres.`,
    );
  }
};

export const productService = {
  async getAll(): Promise<Product[]> {
    const response = await fetch(API_PRODUCTS_URL);

    const raw = await handleResponse<
      Product[] | ApiResponseWrapper<Product[]>
    >(response);

    if (Array.isArray(raw)) return raw;

    return raw.data ?? raw.products ?? [];
  },

  async create(
    payload: ProductFormValues,
    token: string,
  ): Promise<Product> {
    const response = await fetch(API_PRODUCTS_URL, {
      method: "POST",
      headers: getAuthHeaders(token),
      body: JSON.stringify(payload),
    });

    const raw = await handleResponse<
      Product | ApiResponseWrapper<Product>
    >(response);

    if ("_id" in raw) return raw;

    return (raw.data ?? raw.product) as Product;
  },

  async update(
    id: string,
    payload: ProductFormValues,
    token: string,
  ): Promise<Product> {
    console.log("ID enviado a actualización:", id);

    validateId(id);

    const response = await fetch(
      `${API_PRODUCTS_URL}/${encodeURIComponent(id.trim())}`,
      {
        method: "PUT",
        headers: getAuthHeaders(token),
        body: JSON.stringify(payload),
      },
    );

    const raw = await handleResponse<
      Product | ApiResponseWrapper<Product>
    >(response);

    if ("_id" in raw) return raw;

    return (raw.data ?? raw.product) as Product;
  },

  async remove(id: string, token: string): Promise<void> {
    console.log("ID enviado a eliminación:", id);

    validateId(id);

    const response = await fetch(
      `${API_PRODUCTS_URL}/${encodeURIComponent(id.trim())}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      let serverMessage = `No se pudo eliminar el producto (Error ${response.status})`;

      try {
        const errorData = await response.json() as {
          message?: string;
          error?: string;
        };

        serverMessage =
          errorData.message ?? errorData.error ?? serverMessage;
      } catch {
        // Se conserva el mensaje HTTP.
      }

      throw new Error(serverMessage);
    }
  },
};
