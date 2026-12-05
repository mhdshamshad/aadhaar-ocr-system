import axios from "axios";
import type { ApiResponse } from "../types/api";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

export function getApiErrorMessage(
  error: unknown,
  fallback = "Could not connect to the backend.",
): string {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export default api;
