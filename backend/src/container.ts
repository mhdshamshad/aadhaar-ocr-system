import { AadhaarController } from "./modules/aadhaar/aadhaar.controller.js";
import { AadhaarService } from "./modules/aadhaar/aadhaar.service.js";
import { SharpImagePreprocessor } from "./infrastructure/image/sharpImagePreprocessor.js";
import { RegexAadhaarDataExtractor } from "./modules/aadhaar/aadhaarDataExtractor.js";
import { TesseractOcrEngine } from "./infrastructure/ocr/tesseractOcrEngine.js";

const ocrEngine = new TesseractOcrEngine();
const imagePreprocessor = new SharpImagePreprocessor();
const aadhaarDataExtractor = new RegexAadhaarDataExtractor();

const aadhaarService = new AadhaarService(
  ocrEngine,
  imagePreprocessor,
  aadhaarDataExtractor,
);

export const aadhaarController = new AadhaarController(aadhaarService);

export async function disposeOcrEngine(): Promise<void> {
  await ocrEngine.terminate();
}
