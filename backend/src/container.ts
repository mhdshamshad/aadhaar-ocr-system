import { AadhaarController } from "./modules/aadhaar/aadhaar.controller.js";
import { AadhaarService } from "./modules/aadhaar/aadhaar.service.js";
import { TesseractOcrEngine } from "./infrastructure/ocr/tesseractOcrEngine.js";

const ocrEngine = new TesseractOcrEngine();
const aadhaarService = new AadhaarService(ocrEngine);

export const aadhaarController = new AadhaarController(aadhaarService);

export async function disposeOcrEngine(): Promise<void> {
  await ocrEngine.terminate();
}
