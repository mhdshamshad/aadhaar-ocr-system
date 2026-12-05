import type { AadhaarData } from "../entities/aadhaar-data.entity.js";
import { OcrProcessingError } from "../errors/domain.error.js";
import { stripUidSeparators } from "../validators/aadhaar.validator.js";
import { parseAadhaarBack } from "./aadhaar-back.parser.js";
import { parseAadhaarFront } from "./aadhaar-front.parser.js";

/**
 * Combines OCR text from front and back Aadhaar images into a unified AadhaarData entity.
 * Throws OcrProcessingError if no recognizable Aadhaar fields can be extracted.
 */
export function parseAadhaarText(
  frontRawText: string,
  backRawText: string,
  referenceYear: number = new Date().getFullYear(),
): AadhaarData {
  const front = parseAadhaarFront(frontRawText, referenceYear);
  const back = parseAadhaarBack(backRawText);

  const uid = front.uid ?? back.backUid;
  const isUidSame = Boolean(
    front.uid &&
      back.backUid &&
      stripUidSeparators(front.uid) === stripUidSeparators(back.backUid),
  );

  const hasAnyRecognizedField = Boolean(
    uid || front.name || front.dob || front.gender || back.address || back.pincode,
  );

  if (!hasAnyRecognizedField) {
    throw new OcrProcessingError(
      "Could not extract recognizable Aadhaar details from the provided images.",
    );
  }

  return {
    name: front.name,
    dob: front.dob,
    gender: front.gender,
    uid,
    address: back.address,
    pincode: back.pincode,
    ageBand: front.ageBand,
    maskedMobileNumber: front.maskedMobileNumber,
    isUidSame,
  };
}
