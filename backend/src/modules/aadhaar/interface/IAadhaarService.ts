import type { AadhaarData } from "../aadhaar.types.js";

export interface IAadhaarService {
  process(frontBuffer: Buffer, backBuffer: Buffer): Promise<AadhaarData>;
}
