import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatAadhaarUid,
  isValidAadhaarUid,
  isValidPincode,
  isValidVerhoeff,
  sanitizeText,
} from "../../src/domain/validators/aadhaar.validator.js";

describe("aadhaar.validator", () => {
  it("validates Verhoeff checksum on 12-digit Aadhaar numbers", () => {
    assert.equal(isValidVerhoeff("234567891238"), true);
    assert.equal(isValidVerhoeff("234567891239"), false);
    assert.equal(isValidVerhoeff("23456789123a"), false);
  });

  it("validates Aadhaar UID format and Verhoeff checksum", () => {
    assert.equal(isValidAadhaarUid("2345 6789 1238"), true);
    assert.equal(isValidAadhaarUid("2345-6789-1238"), true);
    assert.equal(isValidAadhaarUid("1345 6789 1238"), false); // cannot start with 1
    assert.equal(isValidAadhaarUid("0345 6789 1238"), false); // cannot start with 0
    assert.equal(isValidAadhaarUid("2345 6789 123"), false); // too short
    assert.equal(isValidAadhaarUid("2345 6789 1239"), false); // invalid checksum
  });

  it("formats 12-digit UIDs as XXXX XXXX XXXX", () => {
    assert.equal(formatAadhaarUid("234567891238"), "2345 6789 1238");
    assert.equal(formatAadhaarUid("2345-6789-1238"), "2345 6789 1238");
  });

  it("validates 6-digit Indian pincodes", () => {
    assert.equal(isValidPincode("400706"), true);
    assert.equal(isValidPincode("110001"), true);
    assert.equal(isValidPincode("000706"), false);
    assert.equal(isValidPincode("40070"), false);
  });

  it("sanitizes control characters and collapses whitespace", () => {
    assert.equal(sanitizeText("  John\u0000\t  Doe \n "), "John Doe");
  });
});
