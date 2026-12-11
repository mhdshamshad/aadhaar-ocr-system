import sharp from "sharp";
import { BadRequestError } from "../../shared/errors.js";

const MAX_INPUT_PIXELS = 25_000_000;

export async function preprocessImage(buffer: Buffer): Promise<Buffer> {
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
  } catch (error) {
    throw new BadRequestError("Failed to process uploaded image.");
  }
}
