/**
 * Standardized text and confidence score returned by an OCR engine adapter.
 */
export interface OcrTextResult {
  text: string;
  confidence: number;
}

/**
 * Application port for optical character recognition engines.
 * Concrete adapters (e.g., Tesseract.js) live in infrastructure/.
 */
export interface IOcrEngine {
  recognize(imageBuffer: Buffer): Promise<OcrTextResult>;
}
