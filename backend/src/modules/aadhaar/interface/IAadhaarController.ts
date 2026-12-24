import type { RequestHandler } from "express";

export interface IAadhaarController {
  processAadhaar: RequestHandler;
}
