const VERHOEFF_D: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

/**
 * Strips non-printable control characters and normalizes repeated whitespace.
 */
export function sanitizeText(value: string): string {
  let cleaned = "";
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 32 && code !== 127) {
      cleaned += value[i];
    } else if (code === 9 || code === 10 || code === 13) {
      cleaned += " ";
    }
  }
  return cleaned.replace(/\s+/g, " ").trim();
}

/**
 * Normalizes a candidate UID string into raw 12 digits if possible.
 */
export function stripUidSeparators(uid: string): string {
  return uid.replace(/[\s-]/g, "");
}

/**
 * Formats 12 digits into standard Aadhaar display format `XXXX XXXX XXXX`.
 */
export function formatAadhaarUid(uid: string): string {
  const digits = stripUidSeparators(uid);
  if (!/^\d{12}$/.test(digits)) {
    return digits;
  }
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
}

/**
 * Validates any numeric string using the Verhoeff dihedral checksum algorithm
 * used by UIDAI for 12-digit Aadhaar numbers.
 */
export function isValidVerhoeff(numericValue: string): boolean {
  if (!/^\d+$/.test(numericValue)) {
    return false;
  }

  let checksum = 0;
  const len = numericValue.length;
  for (let i = 0; i < len; i += 1) {
    const digit = Number(numericValue[len - 1 - i]);
    checksum = VERHOEFF_D[checksum][VERHOEFF_P[i % 8][digit]];
  }

  return checksum === 0;
}

/**
 * Checks whether an Aadhaar UID is 12 digits, does not start with 0 or 1,
 * and satisfies the Verhoeff checksum.
 */
export function isValidAadhaarUid(uid: string): boolean {
  const digits = stripUidSeparators(uid);
  if (!/^[2-9]\d{11}$/.test(digits)) {
    return false;
  }
  return isValidVerhoeff(digits);
}

/**
 * Validates a 6-digit Indian postal PIN code (cannot start with 0).
 */
export function isValidPincode(pincode: string): boolean {
  return /^[1-9]\d{5}$/.test(pincode.trim());
}
