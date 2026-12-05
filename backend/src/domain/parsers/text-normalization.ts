import {
  formatAadhaarUid,
  isValidAadhaarUid,
  sanitizeText,
} from "../validators/aadhaar.validator.js";

const UID_CANDIDATE_REGEX = /(?<!\d)([2-9]\d{3}[\s-]?\d{4}[\s-]?\d{4})(?!\d)/g;

/**
 * Splits raw OCR output into trimmed, sanitized non-empty lines.
 */
export function normalizeOcrLines(rawText: string): string[] {
  return rawText
    .split(/\r?\n/)
    .map((line) => sanitizeText(line))
    .filter((line) => line.length > 0);
}

/**
 * Extracts the most reliable 12-digit Aadhaar UID from OCR text.
 * Ignores 16-digit VIDs and prefers candidates passing the Verhoeff checksum.
 */
export function extractBestAadhaarUid(rawText: string): string | null {
  const lines = normalizeOcrLines(rawText);
  const candidates: string[] = [];

  for (const line of lines) {
    if (/\bVID\b/i.test(line)) {
      continue;
    }

    for (const match of line.matchAll(UID_CANDIDATE_REGEX)) {
      candidates.push(formatAadhaarUid(match[1]));
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  const checksumValid = candidates.find((candidate) => isValidAadhaarUid(candidate));
  return checksumValid ?? candidates[0];
}
