import { api } from "../../lib/axios";
import type { ApiResponse } from "../../types/api";
import type { AadhaarData } from "./types";

export async function parseAadhaar(
  front: File,
  back: File,
): Promise<ApiResponse<AadhaarData>> {
  const formData = new FormData();
  formData.append("front", front);
  formData.append("back", back);

  const res = await api.post<ApiResponse<AadhaarData>>(
    "/documents/aadhaar/parse",
    formData,
  );
  return res.data;
} 
