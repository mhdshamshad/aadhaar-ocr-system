export type Side = "front" | "back";

export interface AadhaarData {
  name: string ;
  dob: string;
  gender: "MALE" | "FEMALE" | "TRANSGENDER";
  uid: string;
  address: string;
  pincode: string | null;
  mobile: string | null;
}