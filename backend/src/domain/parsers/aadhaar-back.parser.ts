import { isValidPincode, sanitizeText } from "../validators/aadhaar.validator.js";
import { extractBestAadhaarUid, normalizeOcrLines } from "./text-normalization.js";

export interface BackAadhaarFields {
  address: string | null;
  pincode: string | null;
  backUid: string | null;
}

const BACK_FOOTER_PATTERNS: readonly RegExp[] = [
  /help@uidai/i,
  /www\.uidai/i,
  /\b1947\b/,
  /\bvid\b/i,
  /\bp\.?\s*o\.?\s*box\b/i,
  /unique\s+identification\s+authority/i,
];

const ADDRESS_START_REGEX = /(?:^|\b)(?:address\s*[:\-]?|c\/o|s\/o|d\/o|w\/o)\b/i;

function isFooterOrUidLine(line: string): boolean {
  if (BACK_FOOTER_PATTERNS.some((pattern) => pattern.test(line))) {
    return true;
  }
  // Pure 12-digit UID line
  return /^\d{4}[\s-]?\d{4}[\s-]?\d{4}$/.test(line);
}

function extractPincode(rawText: string): string | null {
  // Mask 12-digit/16-digit numbers first so we don't match 6 digits inside UID/VID
  const withoutLongNumbers = rawText.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}(?:[\s-]?\d{4})?\b/g, " ");
  const matches = withoutLongNumbers.match(/\b[1-9]\d{5}\b/g);
  if (!matches) {
    return null;
  }

  for (let i = matches.length - 1; i >= 0; i -= 1) {
    if (isValidPincode(matches[i])) {
      return matches[i];
    }
  }

  return null;
}

function extractAddress(lines: string[], pincode: string | null): string | null {
  if (lines.length === 0) {
    return null;
  }

  let startIndex = lines.findIndex((line) => ADDRESS_START_REGEX.test(line));
  if (startIndex === -1 && pincode) {
    const pincodeLineIndex = lines.findIndex((line) => line.includes(pincode));
    if (pincodeLineIndex !== -1) {
      startIndex = Math.max(0, pincodeLineIndex - 3);
      while (startIndex < pincodeLineIndex && isFooterOrUidLine(lines[startIndex])) {
        startIndex += 1;
      }
    }
  }

  if (startIndex === -1) {
    return null;
  }

  const collected: string[] = [];
  for (let i = startIndex; i < lines.length; i += 1) {
    const line = lines[i];
    if (isFooterOrUidLine(line)) {
      if (collected.length > 0) {
        break;
      }
      continue;
    }

    const cleanedLine = line.replace(/^address\s*[:\-]\s*/i, "").trim();
    if (cleanedLine.length > 0) {
      collected.push(cleanedLine);
    }

    if (pincode && line.includes(pincode)) {
      break;
    }
  }

  if (collected.length === 0) {
    return null;
  }

  let joined = sanitizeText(collected.join(", "));
  if (pincode) {
    joined = joined.replace(new RegExp(`[,\\s-]*${pincode}\\b.*$`), "").trim();
  }
  joined = joined.replace(/[,\s]+$/, "").trim();

  return joined.length > 0 ? joined : null;
}

/**
 * Extracts address, pincode, and back UID from OCR text of the Aadhaar card back side.
 */
export function parseAadhaarBack(rawText: string): BackAadhaarFields {
  const lines = normalizeOcrLines(rawText);
  const pincode = extractPincode(rawText);

  return {
    address: extractAddress(lines, pincode),
    pincode,
    backUid: extractBestAadhaarUid(rawText),
  };
}
