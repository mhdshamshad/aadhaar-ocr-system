import api from "../lib/api";
import type { ApiInfo, ApiResponse } from "../types/api";

export async function getApiStatus(): Promise<ApiResponse<ApiInfo>> {
  const response = await api.get<ApiResponse<ApiInfo>>("/");
  const body = response.data;

  if (!body.success) {
    throw new Error(body.message || "The API request failed.");
  }

  return body;
}
