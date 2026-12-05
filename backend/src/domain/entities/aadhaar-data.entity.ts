export type AadhaarGender = "MALE" | "FEMALE" | "TRANSGENDER";

/**
 * Core domain entity representing structured information extracted from
 * front and back images of an Indian Aadhaar card.
 */
export interface AadhaarData {
  name: string | null;
  dob: string | null;
  gender: AadhaarGender | null;
  uid: string | null;
  address: string | null;
  pincode: string | null;
  ageBand: string | null;
  maskedMobileNumber: string | null;
  isUidSame: boolean;
}
