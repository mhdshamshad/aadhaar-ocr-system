import type { ProcessAadhaarInputDto, UploadedImageInput } from "../../../application/dtos/process-aadhaar.dto.js";
import { BadRequestError } from "../../utils/AppError.js";

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export type SupportedImageMime = "image/jpeg" | "image/png" | "image/webp";

type ValidationIssue = {
  field: string;
  message: string;
};

/**
 * Inspects file magic bytes so spoofed extensions or Content-Type headers are rejected.
 */
export function detectImageMimeFromMagicBytes(buffer: Buffer): SupportedImageMime | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

function validateSide(
  side: "front" | "back",
  file: Express.Multer.File | undefined,
  maxFileSizeBytes: number,
  issues: ValidationIssue[],
): UploadedImageInput | null {
  if (!file) {
    issues.push({
      field: side,
      message: `Aadhaar ${side} image is required.`,
    });
    return null;
  }

  if (!file.buffer || file.buffer.length === 0 || file.size <= 0) {
    issues.push({
      field: side,
      message: `Aadhaar ${side} image file cannot be empty.`,
    });
    return null;
  }

  if (file.size > maxFileSizeBytes) {
    issues.push({
      field: side,
      message: `Aadhaar ${side} image exceeds the maximum allowed size.`,
    });
    return null;
  }

  const detectedMime = detectImageMimeFromMagicBytes(file.buffer);
  if (!detectedMime) {
    issues.push({
      field: side,
      message: `Aadhaar ${side} file content is not a valid JPG, PNG, or WebP image.`,
    });
    return null;
  }

  return {
    buffer: file.buffer,
    mimeType: detectedMime,
    originalName: file.originalname,
    size: file.size,
  };
}

/**
 * Validates multipart uploaded files (`front` and `back`) and maps them to ProcessAadhaarInputDto.
 */
export function validateUploadedAadhaarFiles(
  files: Express.Request["files"],
  maxFileSizeBytes: number,
): ProcessAadhaarInputDto {
  const fileMap =
    files && !Array.isArray(files)
      ? (files as Record<string, Express.Multer.File[] | undefined>)
      : {};

  const issues: ValidationIssue[] = [];
  const front = validateSide("front", fileMap.front?.[0], maxFileSizeBytes, issues);
  const back = validateSide("back", fileMap.back?.[0], maxFileSizeBytes, issues);

  if (issues.length > 0 || !front || !back) {
    throw new BadRequestError("Invalid Aadhaar image upload.", issues);
  }

  return { front, back };
}
