import sharp from "sharp";
import { BadRequestError } from "../../shared/errors.js";
import type { IImagePreprocessor } from "../../shared/ports/imagePreprocessor.interface.js";

const MAX_INPUT_PIXELS = 25_000_000;

export class SharpImagePreprocessor implements IImagePreprocessor {
  async preprocess(buffer: Buffer): Promise<Buffer> {
    if (!buffer.length) {
      throw new BadRequestError("Uploaded image cannot be empty.");
    }

    try {
      return await sharp(buffer, {
        failOn: "error",
        limitInputPixels: MAX_INPUT_PIXELS,
      })
        .rotate()
        .resize({ width: 1800 })
        .grayscale()
        .normalise()
        .png()
        .toBuffer();
    } catch {
      throw new BadRequestError("Failed to process uploaded image.");
    }
  }
}
