export interface OcrRecognition {
  text: string;
  confidence: number;
}

export interface IOcrEngine {
  recognize(image: Buffer): Promise<OcrRecognition>;
}
