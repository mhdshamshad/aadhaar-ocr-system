export type AadhaarGender = "MALE" | "FEMALE" | "TRANSGENDER";

export interface AadhaarData {
  name: string;
  dob: string;
  gender: AadhaarGender;
  uid: string;
  address: string;
  pincode: string;
  mobile: string | null;
}

type Nullable<T> = { [K in keyof T]: T[K] | null };
 
export type ExtractedFrontData = Nullable<Omit<AadhaarData , "address" | "pincode">>
export type ExtractedBackData = Nullable<Pick<AadhaarData,"address" | "pincode" |"uid">>

