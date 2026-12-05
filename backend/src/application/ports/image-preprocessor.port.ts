/**
 * Application port for preprocessing uploaded card images prior to OCR.
 * Concrete adapters (e.g., Sharp) live in infrastructure/.
 */
export interface IImagePreprocessor {
  preprocess(imageBuffer: Buffer): Promise<Buffer>;
}
