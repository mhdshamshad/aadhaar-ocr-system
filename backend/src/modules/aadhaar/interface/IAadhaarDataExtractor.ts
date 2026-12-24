import type {
  ExtractedBackData,
  ExtractedFrontData,
} from "../aadhaar.types.js";

export interface IAadhaarDataExtractor {
  extractFront(ocrText: string): ExtractedFrontData;
  extractBack(ocrText: string): ExtractedBackData;
}
