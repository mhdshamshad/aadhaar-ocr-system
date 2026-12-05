import { ProcessAadhaarOcrUseCase } from "./application/use-cases/process-aadhaar-ocr.usecase.js";
import { env } from "./infrastructure/config/env.js";
import { SharpImagePreprocessor } from "./infrastructure/image/sharp-image-preprocessor.js";
import { TesseractOcrEngine } from "./infrastructure/ocr/tesseract-ocr.engine.js";
import { OcrController } from "./presentation/http/controllers/ocr.controller.js";

// 1. Infrastructure tools
const imagePreprocessor = new SharpImagePreprocessor();
const ocrEngine = new TesseractOcrEngine(env.OCR_LANG);

// 2. Application use case (inject tools)
const processAadhaarOcrUseCase = new ProcessAadhaarOcrUseCase(
  imagePreprocessor,
  ocrEngine,
);

// 3. Presentation controller (inject use case)
export const ocrController = new OcrController(processAadhaarOcrUseCase);
