import {
  AadhaarGender,
  ExtractedBackData,
  ExtractedFrontData,
} from "./aadhaar.types.js";
import type { IAadhaarDataExtractor } from "./interface/IAadhaarDataExtractor.js";

const BIRTH_LINE = /\b(DOB|YOB|YEAR\s+OF\s+BIRTH)\b/i;
const NAME_BLOCKED =
  /\b(government|india|aadhaar|aadhar|uidai|male|female|address)\b/i;

export class RegexAadhaarDataExtractor implements IAadhaarDataExtractor {
  extractFront(ocrText: string): ExtractedFrontData {
    const text = cleanText(ocrText);

    return {
      name: extractName(ocrText),
      dob: extractDob(text),
      gender: extractGender(text),
      uid: extractUid(text),
      mobile: extractMobileNumber(text),
    };
  }

  extractBack(ocrText: string): ExtractedBackData {
    const text = cleanText(ocrText);
    const pincode = extractPincode(text);

    return {
      uid: extractUid(text),
      pincode,
      address: extractAddress(ocrText, pincode),
    };
  }
}

function cleanText(text: string): string {
  return text
    .split("\n")
    .map((line) =>
      line
        .replace(/[^a-zA-Z0-9\s/+-]/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}

export function extractGender(text: string): AadhaarGender | null {
  const match = text.match(/\b(MALE|FEMALE|TRANSGENDER)\b/i);
  return match ? (match[1].toUpperCase() as AadhaarGender) : null;
}

export function extractUid(text: string): string | null {
  const withoutVid = text
    .replace(/^.*\bVID\b.*$/gim, " ")
    .replace(/(?<!\d)\d{4} ?\d{4} ?\d{4} ?\d{4}(?!\d)/g, " ");
  const match = withoutVid.match(
    /(?<![\d+])[2-9]\d{3} ?\d{4} ?\d{4}(?! ?\d{2})/,
  );
  return match ? match[0].replace(/ /g, "") : null;
}

export function extractMobileNumber(text: string): string | null {
  const match = text.match(/(?<!\d)(?:\+91[ -]?|0)?([6-9]\d{9})(?!\d)/);
  return match ? match[1] : null;
}

export function extractDob(text: string): string | null {
  const currentYear = new Date().getFullYear();
  const lines = text
    .split("\n")
    .filter((line) => !/\b(issue|issued|download|print)/i.test(line))
    .sort((a, b) => Number(BIRTH_LINE.test(b)) - Number(BIRTH_LINE.test(a)));

  for (const line of lines) {
    for (const m of line.matchAll(
      /(?<!\d)(\d{2})[/-](\d{2})[/-](\d{4})(?!\d)/g,
    )) {
      const [, dd, mm, yyyy] = m;
      const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
      const isReal =
        date.getDate() === Number(dd) && date.getMonth() === Number(mm) - 1;
      if (isReal && Number(yyyy) >= 1900 && date <= new Date()) {
        return `${dd}/${mm}/${yyyy}`;
      }
    }
  }
  const yob = text.match(
    /\b(?:YOB|YEAR\s+OF\s+BIRTH)\b[^\d\n]{0,10}(\d{4})\b/i,
  );
  if (yob && Number(yob[1]) >= 1900 && Number(yob[1]) <= currentYear)
    return yob[1];

  return null;
}

// The name is the closest readable line ABOVE the DOB line
export function extractName(frontText: string): string | null {
  const lines = frontText.split("\n").filter((line) => line.trim());
  let dobIndex = lines.findIndex((line) => BIRTH_LINE.test(line));

  if (dobIndex === -1) {
    dobIndex = lines.findIndex(
      (l) =>
        /\d{2}[/-]\d{2}[/-]\d{4}/.test(l) && !/issue|download|print/i.test(l),
    );
  }

  for (let i = dobIndex - 1; i >= Math.max(0, dobIndex - 3); i--) {
    if (NAME_BLOCKED.test(lines[i])) continue;

    const words = lines[i]
      .replace(/^[^=|«»©$]*[=|«»©$]/, "")
      .split(/[^a-zA-Z]+/)
      .filter((word) => /^(?:[A-Z][a-z]*|[A-Z]+)$/.test(word));

    if (words.some((word) => word.length >= 3)) return words.join(" ");
  }

  return null;
}

export function extractPincode(backText: string): string | null {
  const withoutLongNums = backText.replace(
    /(?<!\d)\d{4} ?\d{4} ?\d{4}(?: ?\d{4})?(?!\d)/g,
    " ",
  );
  const matches = withoutLongNums.match(/\b[1-9]\d{5}\b/g);
  return matches ? matches[matches.length - 1] : null;
}

export function extractAddress(
  backText: string,
  pincode: string | null,
): string | null {
  if (!pincode) return null;

  const lines = backText
    .split("\n")
    .map((l) =>
      l
        .replace(/(^|\s)[$5S]\/[O0]\b/gi, "$1S/O")
        .replace(/\bC\/C\b/gi, "C/O")
        .trim(),
    )
    .filter(Boolean);

  const end = lines.map((l) => l.includes(pincode)).lastIndexOf(true);
  if (end === -1) return null;

  let start = end;
  while (
    start > 0 &&
    end - start < 7 &&
    !/address\b|\b[sdwc]\/o\b/i.test(lines[start]) &&
    !/\b(authority|government|uidai|aadhaar|vid)\b|\d{5}/i.test(
      lines[start - 1],
    )
  ) {
    start--;
  }

  const address = lines
    .slice(start, end + 1)
    .map((l) =>
      l
        .replace(/^.*?address\s*:\s*/i, "")
        .replace(/[^a-zA-Z0-9\s,./:-]/g, " ")
        .replace(/\s+/g, " ")
        .replace(/^[,\s]+|[,\s]+$/g, ""),
    )
    .filter(Boolean)
    .join(", ")
    .split(pincode)[0];

  return address.replace(/^[,\s-]+|[,\s-]+$/g, "") || null;
}
