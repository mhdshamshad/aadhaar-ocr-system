import { api } from "../../lib/axios";
import type { ApiResponse } from "../../types/api";

export async function parseAadhaar(
  front: File,
  back: File,
): Promise<ApiResponse<null>> {
  const formData = new FormData();
  formData.append("front", front);
  formData.append("back", back);

  const res = await api.post<ApiResponse<null>>(
    "/documents/aadhaar/parse",
    formData,
  );
  return res.data;
}
