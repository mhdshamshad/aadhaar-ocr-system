import axios from "axios";
import { type ApiResponse } from "../types/api";

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    if (error.code === "ERR_NETWORK") {
      return "Unable to connect to the server. Please check your network connection.";
    }
    return error.response?.data.message ?? error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Could not connect to the backend.";
}
