import Tesseract from "tesseract.js";
import type { IOcrEngine, OcrTextResult } from "../../application/ports/ocr-engine.port.js";
import { OcrProcessingError } from "../../domain/errors/domain.error.js";

/**
 * Tesseract.js implementation of IOcrEngine.
 * Creates an isolated worker per recognition call so parallel front/back OCR
 * runs safely without shared worker contention, then terminates it cleanly.
 */
export class TesseractOcrEngine implements IOcrEngine {
  constructor(private readonly language: string = "eng") {}

  async recognize(imageBuffer: Buffer): Promise<OcrTextResult> {
    let worker: Tesseract.Worker | null = null;

    try {
      worker = await Tesseract.createWorker(this.language);
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
      });

      const { data } = await worker.recognize(imageBuffer);
      return {
        text: data.text ?? "",
        confidence: typeof data.confidence === "number" ? data.confidence : 0,
      };
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unknown OCR engine failure";
      throw new OcrProcessingError(`OCR engine failed to process image: ${detail}`);
    } finally {
      if (worker) {
        await worker.terminate().catch(() => undefined);
      }
    }
  }
}
