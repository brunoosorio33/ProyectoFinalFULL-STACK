import { API_PRODUCTS_URL } from "../data/productFormConfig";
import type { Product, ProductFormValues } from "../types/product.types";

interface ApiResponseWrapper<T> {
  data?: T;
  product?: T;
  products?: T;
  message?: T;
}

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    let serverMessage = `Error HTTP ${response.status}: No se pudo completar la operación`;

    try {
      const errorData = (await response.json()) as {
        message?: string;
        error?: string;
      };

      if (errorData.message || errorData.error) {
        serverMessage = errorData.message ?? errorData.error ?? serverMessage;
      }
    } catch {
      // Se mantiene el mensaje HTTP si la respuesta no contiene JSON.
    }

    throw new Error(serverMessage);
  }

  return (await response.json()) as T;
};

const getAuthHeaders = (token: string) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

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
    const response = await fetch(`${API_PRODUCTS_URL}/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(token),
      body: JSON.stringify(payload),
    });

    const raw = await handleResponse<
      Product | ApiResponseWrapper<Product>
    >(response);

    if ("_id" in raw) return raw;

    return (raw.data ?? raw.product) as Product;
  },

  async remove(id: string, token: string): Promise<void> {
    const response = await fetch(`${API_PRODUCTS_URL}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      let serverMessage = `No se pudo eliminar el producto (Error ${response.status})`;

      try {
        const errorData = await response.json() as {
          message?: string;
          error?: string;
        };

        serverMessage = errorData.message ?? errorData.error ?? serverMessage;
      } catch {
        // Se mantiene el mensaje HTTP.
      }

      throw new Error(serverMessage);
    }
  },
};