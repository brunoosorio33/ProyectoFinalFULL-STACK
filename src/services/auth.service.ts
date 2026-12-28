import { API_AUTH_URL } from "../data/productFormConfig";

import type {
  AuthCredentials,
  AuthResponse,
} from "../types/auth.types";

const handleResponse = async (
  response: Response,
): Promise<AuthResponse> => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "No se pudo completar la autenticación.",
    );
  }

  return data as AuthResponse;
};

export const authService = {
  async login(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_AUTH_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    return handleResponse(response);
  },

  async register(credentials: AuthCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_AUTH_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });

    return handleResponse(response);
  },
};
