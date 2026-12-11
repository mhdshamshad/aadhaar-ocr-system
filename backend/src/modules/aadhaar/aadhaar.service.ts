import { preprocessImage } from "../../infrastructure/image/imagePreprocessor.js";
import type { IOcrEngine } from "../../shared/ports/ocrEngine.interface.js";

export interface AadhaarOcrText {
  front: string;
  back: string;
}

export class AadhaarService {
  constructor(private readonly ocrEngine: IOcrEngine) {}

  async process(frontBuffer: Buffer, backBuffer: Buffer): Promise<AadhaarOcrText> {
    const front = await this.recognizeSide(frontBuffer);
    const back = await this.recognizeSide(backBuffer);
    return { front, back };
  }

  private async recognizeSide(image: Buffer): Promise<string> {
    const processedImage = await preprocessImage(image);
    const result = await this.ocrEngine.recognize(processedImage);

    return result.text;
  }
}