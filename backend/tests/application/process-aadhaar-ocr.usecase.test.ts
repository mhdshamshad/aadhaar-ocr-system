import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { IImagePreprocessor } from "../../src/application/ports/image-preprocessor.port.js";
import type { IOcrEngine, OcrTextResult } from "../../src/application/ports/ocr-engine.port.js";
import { ProcessAadhaarOcrUseCase } from "../../src/application/use-cases/process-aadhaar-ocr.usecase.js";
import {
  InvalidAadhaarInputError,
  OcrProcessingError,
} from "../../src/domain/errors/domain.error.js";

describe("ProcessAadhaarOcrUseCase", () => {
  it("preprocesses both images, runs OCR, and returns parsed Aadhaar data", async () => {
    let preprocessCount = 0;
    const fakePreprocessor: IImagePreprocessor = {
      async preprocess(imageBuffer: Buffer): Promise<Buffer> {
        preprocessCount += 1;
        return imageBuffer;
      },
    };

    const fakeOcrEngine: IOcrEngine = {
      async recognize(imageBuffer: Buffer): Promise<OcrTextResult> {
        const label = imageBuffer.toString("utf8");
        if (label === "front-image") {
          return {
            text: "Government of India\nVikram Rao\nDOB: 10/04/1994\nMALE\n2345 6789 1238",
            confidence: 92,
          };
        }
        return {
          text: "Address: S/O Suresh Rao, Madhapur, Hyderabad 500081\n2345 6789 1238",
          confidence: 88,
        };
      },
    };

    const useCase = new ProcessAadhaarOcrUseCase(fakePreprocessor, fakeOcrEngine);

    const output = await useCase.execute({
      front: {
        buffer: Buffer.from("front-image"),
        mimeType: "image/jpeg",
        originalName: "front.jpg",
        size: 11,
      },
      back: {
        buffer: Buffer.from("back-image"),
        mimeType: "image/jpeg",
        originalName: "back.jpg",
        size: 10,
      },
    });

    assert.equal(preprocessCount, 2);
    assert.equal(output.parsedData.name, "Vikram Rao");
    assert.equal(output.parsedData.uid, "2345 6789 1238");
    assert.equal(output.parsedData.pincode, "500081");
    assert.equal(output.parsedData.isUidSame, true);
    assert.deepEqual(output.confidence, { front: 92, back: 88 });
  });

  it("throws InvalidAadhaarInputError when an image buffer is empty", async () => {
    const fakePreprocessor: IImagePreprocessor = {
      async preprocess() {
        throw new Error("Should not be called");
      },
    };
    const fakeOcrEngine: IOcrEngine = {
      async recognize() {
        throw new Error("Should not be called");
      },
    };

    const useCase = new ProcessAadhaarOcrUseCase(fakePreprocessor, fakeOcrEngine);

    await assert.rejects(
      () =>
        useCase.execute({
          front: {
            buffer: Buffer.alloc(0),
            mimeType: "image/png",
            originalName: "front.png",
            size: 0,
          },
          back: {
            buffer: Buffer.from("back"),
            mimeType: "image/png",
            originalName: "back.png",
            size: 4,
          },
        }),
      (err: unknown) => err instanceof InvalidAadhaarInputError,
    );
  });

  it("propagates OcrProcessingError when OCR text cannot be parsed", async () => {
    const fakePreprocessor: IImagePreprocessor = {
      async preprocess(buf) {
        return buf;
      },
    };
    const fakeOcrEngine: IOcrEngine = {
      async recognize() {
        return { text: "blurry unreadable noise", confidence: 12 };
      },
    };

    const useCase = new ProcessAadhaarOcrUseCase(fakePreprocessor, fakeOcrEngine);

    await assert.rejects(
      () =>
        useCase.execute({
          front: {
            buffer: Buffer.from("f"),
            mimeType: "image/jpeg",
            originalName: "f.jpg",
            size: 1,
          },
          back: {
            buffer: Buffer.from("b"),
            mimeType: "image/jpeg",
            originalName: "b.jpg",
            size: 1,
          },
        }),
      (err: unknown) => err instanceof OcrProcessingError,
    );
  });
});
