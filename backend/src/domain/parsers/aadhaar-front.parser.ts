import type { AadhaarGender } from "../entities/aadhaar-data.entity.js";
import { sanitizeText } from "../validators/aadhaar.validator.js";
import { extractBestAadhaarUid, normalizeOcrLines } from "./text-normalization.js";

export interface FrontAadhaarFields {
  name: string | null;
  dob: string | null;
  gender: AadhaarGender | null;
  uid: string | null;
  ageBand: string | null;
  maskedMobileNumber: string | null;
}

const NOISE_LINE_PATTERNS: readonly RegExp[] = [
  /government\s+of\s+india/i,
  /unique\s+identification/i,
  /\buidai\b/i,
  /\baadhaar\b/i,
  /\benrol?ment\b/i,
  /\bdownload\s+date\b/i,
  /\bissue\s+date\b/i,
  /\bvid\b/i,
  /\bdob\b/i,
  /date\s+of\s+birth/i,
  /year\s+of\s+birth/i,
  /\byob\b/i,
  /\b(male|female|transgender)\b/i,
  /\bmera\s+aadhaar\b/i,
  /\bpehc?han\b/i,
  /\bhelp@/i,
  /\bwww\./i,
];

function isNoiseLine(line: string): boolean {
  return NOISE_LINE_PATTERNS.some((pattern) => pattern.test(line));
}

function isLikelyEnglishName(line: string): boolean {
  if (isNoiseLine(line)) {
    return false;
  }

  const cleaned = line.replace(/[^A-Za-z.\s']/g, " ").replace(/\s+/g, " ").trim();
  if (cleaned.length < 3 || cleaned.length > 60) {
    return false;
  }

  // Reject lines dominated by digits or OCR symbols
  const letterCount = (line.match(/[A-Za-z]/g) ?? []).length;
  const digitCount = (line.match(/\d/g) ?? []).length;
  if (letterCount < 3 || digitCount > 0) {
    return false;
  }

  return letterCount / line.replace(/\s+/g, "").length >= 0.75;
}

function cleanNameLine(line: string): string {
  const withoutLabel = line.replace(/^name\s*[:\-]\s*/i, "");
  return sanitizeText(withoutLabel.replace(/[^A-Za-z.\s']/g, " "));
}

function extractDobAndLineIndex(lines: string[]): { dob: string | null; lineIndex: number } {
  const labeledDobRegex = /(?:DOB|D\.O\.B|Date\s+of\s+Birth)\s*[:\-]?\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i;
  const standaloneDobRegex = /\b(\d{2}[\/\-]\d{2}[\/\-]\d{4})\b/;
  const yobRegex = /(?:Year\s+of\s+Birth|YOB)\s*[:\-]?\s*((?:19|20)\d{2})/i;

  for (let i = 0; i < lines.length; i += 1) {
    const labeled = lines[i].match(labeledDobRegex);
    if (labeled) {
      return { dob: labeled[1].replace(/-/g, "/"), lineIndex: i };
    }
  }

  for (let i = 0; i < lines.length; i += 1) {
    if (/(?:download|issue|print)\s*date/i.test(lines[i])) {
      continue;
    }
    const standalone = lines[i].match(standaloneDobRegex);
    if (standalone) {
      return { dob: standalone[1].replace(/-/g, "/"), lineIndex: i };
    }
  }

  for (let i = 0; i < lines.length; i += 1) {
    const yob = lines[i].match(yobRegex);
    if (yob) {
      return { dob: yob[1], lineIndex: i };
    }
  }

  return { dob: null, lineIndex: -1 };
}

function extractGender(rawText: string): AadhaarGender | null {
  if (/\btransgender\b/i.test(rawText)) {
    return "TRANSGENDER";
  }
  if (/\bfemale\b/i.test(rawText)) {
    return "FEMALE";
  }
  if (/\bmale\b/i.test(rawText)) {
    return "MALE";
  }
  return null;
}

function extractName(lines: string[], dobLineIndex: number, hasAadhaarAnchor: boolean): string | null {
  for (const line of lines) {
    const explicit = line.match(/^name\s*[:\-]\s*(.+)$/i);
    if (explicit && isLikelyEnglishName(explicit[1])) {
      return cleanNameLine(explicit[1]);
    }
  }

  if (dobLineIndex > 0) {
    for (let i = dobLineIndex - 1; i >= Math.max(0, dobLineIndex - 3); i -= 1) {
      if (isLikelyEnglishName(lines[i])) {
        return cleanNameLine(lines[i]);
      }
    }
  }

  for (let i = 0; i < lines.length; i += 1) {
    if (/^to\b/i.test(lines[i]) && i + 1 < lines.length && isLikelyEnglishName(lines[i + 1])) {
      return cleanNameLine(lines[i + 1]);
    }
  }

  if (hasAadhaarAnchor) {
    for (const line of lines) {
      if (isLikelyEnglishName(line)) {
        return cleanNameLine(line);
      }
    }
  }

  return null;
}

function extractMaskedMobileNumber(rawText: string): string | null {
  const maskedMatch = rawText.match(/(?:\*{4,8}|[xX]{4,8})\d{4}/);
  if (maskedMatch) {
    return maskedMatch[0].replace(/[xX]/g, "*");
  }

  const labeledMatch = rawText.match(/mobile(?:\s*no\.?)?\s*[:\-]?\s*([*xX\d]{6,10})/i);
  if (labeledMatch) {
    return labeledMatch[1].replace(/[xX]/g, "*");
  }

  return null;
}

function computeAgeBand(dob: string | null, referenceYear: number): string | null {
  if (!dob) {
    return null;
  }

  const yearMatch = dob.match(/((?:19|20)\d{2})$/);
  if (!yearMatch) {
    return null;
  }

  const birthYear = Number(yearMatch[1]);
  const age = referenceYear - birthYear;
  if (age < 0 || age > 120) {
    return null;
  }

  const lowerBound = Math.floor(age / 10) * 10;
  return `${lowerBound}-${lowerBound + 10}`;
}

/**
 * Extracts structured fields from OCR text of the Aadhaar card front side.
 */
export function parseAadhaarFront(
  rawText: string,
  referenceYear: number = new Date().getFullYear(),
): FrontAadhaarFields {
  const lines = normalizeOcrLines(rawText);
  const { dob, lineIndex } = extractDobAndLineIndex(lines);
  const gender = extractGender(rawText);
  const uid = extractBestAadhaarUid(rawText);
  const hasAadhaarAnchor = Boolean(
    dob ||
      gender ||
      uid ||
      /(?:government\s+of\s+india|unique\s+identification|\baadhaar\b|\buidai\b)/i.test(rawText),
  );

  return {
    name: extractName(lines, lineIndex, hasAadhaarAnchor),
    dob,
    gender,
    uid,
    ageBand: computeAgeBand(dob, referenceYear),
    maskedMobileNumber: extractMaskedMobileNumber(rawText),
  };
}
