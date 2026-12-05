import type { AadhaarData } from "../../domain/entities/aadhaar-data.entity.js";

export interface UploadedImageInput {
  buffer: Buffer;
  mimeType: string;
  originalName: string;
  size: number;
}

export interface ProcessAadhaarInputDto {
  front: UploadedImageInput;
  back: UploadedImageInput;
}

export interface ProcessAadhaarOutputDto {
  parsedData: AadhaarData;
  rawText: {
    front: string;
    back: string;
  };
  confidence: {
    front: number;
    back: number;
  };
}
