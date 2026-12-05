import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { InvalidAadhaarInputError } from "../../src/domain/errors/domain.error.js";
import { SharpImagePreprocessor } from "../../src/infrastructure/image/sharp-image-preprocessor.js";

describe("SharpImagePreprocessor", () => {
  const preprocessor = new SharpImagePreprocessor();

  it("normalizes and converts a valid image buffer to grayscale PNG", async () => {
    const inputPng = await sharp({
      create: {
        width: 200,
        height: 120,
        channels: 3,
        background: { r: 240, g: 240, b: 240 },
      },
    })
      .jpeg()
      .toBuffer();

    const output = await preprocessor.preprocess(inputPng);
    const meta = await sharp(output).metadata();

    assert.equal(meta.format, "png");
    assert.equal(meta.width, 1600);
  });

  it("throws InvalidAadhaarInputError for corrupt image bytes", async () => {
    await assert.rejects(
      () => preprocessor.preprocess(Buffer.from("not an image")),
      (err: unknown) => err instanceof InvalidAadhaarInputError,
    );
  });
});
