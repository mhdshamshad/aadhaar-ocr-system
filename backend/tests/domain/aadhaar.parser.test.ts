import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OcrProcessingError } from "../../src/domain/errors/domain.error.js";
import { parseAadhaarText } from "../../src/domain/parsers/aadhaar.parser.js";

describe("aadhaar.parser", () => {
  it("parses front and back Aadhaar text with matching UID", () => {
    const frontText = `
      Government of India
      Download Date: 12/01/2023
      Rohan Sharma
      DOB: 05/11/1997
      MALE
      Mobile: ******2181
      2345 6789 1238
      VID : 9123 4567 8901 2345
    `;

    const backText = `
      Unique Identification Authority of India
      Address: S/O Raj Sharma, NRI Complex, Sector-56
      Navi Mumbai, Maharashtra - 400706
      2345 6789 1238
      help@uidai.gov.in 1947
    `;

    const result = parseAadhaarText(frontText, backText, 2026);

    assert.equal(result.name, "Rohan Sharma");
    assert.equal(result.dob, "05/11/1997");
    assert.equal(result.gender, "MALE");
    assert.equal(result.uid, "2345 6789 1238");
    assert.equal(result.pincode, "400706");
    assert.equal(
      result.address,
      "S/O Raj Sharma, NRI Complex, Sector-56, Navi Mumbai, Maharashtra",
    );
    assert.equal(result.ageBand, "20-30");
    assert.equal(result.maskedMobileNumber, "******2181");
    assert.equal(result.isUidSame, true);
  });

  it("handles FEMALE gender without matching MALE and supports Year of Birth", () => {
    const frontText = `
      Government of India
      Ananya Nair
      Year of Birth: 1991
      FEMALE
      2345 6789 1238
    `;

    const backText = `
      Address: D/O Krishnan Nair, MG Road, Kochi, Kerala 682016
    `;

    const result = parseAadhaarText(frontText, backText, 2026);

    assert.equal(result.name, "Ananya Nair");
    assert.equal(result.dob, "1991");
    assert.equal(result.gender, "FEMALE");
    assert.equal(result.ageBand, "30-40");
    assert.equal(result.pincode, "682016");
    assert.equal(result.isUidSame, false);
  });

  it("marks isUidSame false when front and back UIDs differ", () => {
    const frontText = `
      Priya Verma
      DOB: 14-08-2000
      FEMALE
      2345 6789 1238
    `;

    const backText = `
      Address: C/O Anil Verma, Indiranagar, Bengaluru 560038
      9876 5432 1098
    `;

    const result = parseAadhaarText(frontText, backText, 2026);

    assert.equal(result.uid, "2345 6789 1238");
    assert.equal(result.dob, "14/08/2000");
    assert.equal(result.isUidSame, false);
  });

  it("throws OcrProcessingError when no recognizable Aadhaar fields exist", () => {
    assert.throws(
      () => parseAadhaarText("### ???", "random blurry text"),
      (err: unknown) => err instanceof OcrProcessingError,
    );
  });
});
