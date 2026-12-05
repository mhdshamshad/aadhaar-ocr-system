import sharp from "sharp";
import type { IImagePreprocessor } from "../../application/ports/image-preprocessor.port.js";
import { InvalidAadhaarInputError } from "../../domain/errors/domain.error.js";

const MIN_TARGET_WIDTH = 1400;
const MAX_TARGET_WIDTH = 2200;

/**
 * Sharp-based implementation of IImagePreprocessor.
 * Auto-orients EXIF rotation, normalizes dimensions, converts to grayscale,
 * boosts contrast, and sharpens text for cleaner OCR.
 */
export class SharpImagePreprocessor implements IImagePreprocessor {
  async preprocess(imageBuffer: Buffer): Promise<Buffer> {
    try {
      const image = sharp(imageBuffer, { failOn: "error" });
      const metadata = await image.metadata();

      if (!metadata.width || !metadata.height) {
        throw new InvalidAadhaarInputError("Uploaded file is not a valid readable image.");
      }

      let pipeline = sharp(imageBuffer).rotate();

      if (metadata.width < MIN_TARGET_WIDTH) {
        pipeline = pipeline.resize({ width: 1600, withoutEnlargement: false });
      } else if (metadata.width > MAX_TARGET_WIDTH) {
        pipeline = pipeline.resize({ width: 2000, withoutEnlargement: true });
      }

      return await pipeline.grayscale().normalise().sharpen().png().toBuffer();
    } catch (error) {
      if (error instanceof InvalidAadhaarInputError) {
        throw error;
      }
      throw new InvalidAadhaarInputError(
        "Failed to decode uploaded image. Ensure it is a valid JPG, PNG, or WebP file.",
      );
    }
  }
}
