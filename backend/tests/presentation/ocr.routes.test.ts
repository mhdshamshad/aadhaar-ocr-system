import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, describe, it } from "node:test";
import express from "express";
import type { IImagePreprocessor } from "../../src/application/ports/image-preprocessor.port.js";
import type { IOcrEngine, OcrTextResult } from "../../src/application/ports/ocr-engine.port.js";
import { ProcessAadhaarOcrUseCase } from "../../src/application/use-cases/process-aadhaar-ocr.usecase.js";
import { OcrController } from "../../src/presentation/http/controllers/ocr.controller.js";
import { errorHandler } from "../../src/presentation/http/middlewares/error.middleware.js";
import { createAadhaarUploadMiddleware } from "../../src/presentation/http/middlewares/upload.middleware.js";

// Minimal valid 1x1 PNG binary (header + IHDR + IDAT + IEND)
const VALID_PNG_BYTES = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
  0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
  0xde, 0x00, 0x00, 0x00, 0x0c, 0x49, 0x44, 0x41,
  0x54, 0x08, 0xd7, 0x63, 0xf8, 0xcf, 0xc0, 0x00,
  0x00, 0x03, 0x01, 0x01, 0x00, 0x18, 0xdd, 0x8d,
  0xb0, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e,
  0x44, 0xae, 0x42, 0x60, 0x82,
]);

// Minimal JPEG magic-byte header for upload-validation tests
const VALID_JPEG_HEADER_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

describe("POST /api/ocr/process", () => {
  let server: Server;
  let baseUrl: string;
  let nextFrontText =
    "Government of India\nRohan Sharma\nDOB: 05/11/1997\nMALE\n2345 6789 1238";
  let nextBackText =
    "Address: S/O Raj Sharma, NRI Complex, Sector-56, Navi Mumbai 400706\n2345 6789 1238";

  before(async () => {
    const fakePreprocessor: IImagePreprocessor = {
      async preprocess(buffer: Buffer): Promise<Buffer> {
        return buffer;
      },
    };

    let callIndex = 0;
    const fakeOcrEngine: IOcrEngine = {
      async recognize(): Promise<OcrTextResult> {
        callIndex += 1;
        // Odd calls = front, even calls = back (per Promise.all order in UseCase)
        if (callIndex % 2 === 1) {
          return { text: nextFrontText, confidence: 91 };
        }
        return { text: nextBackText, confidence: 89 };
      },
    };

    const useCase = new ProcessAadhaarOcrUseCase(fakePreprocessor, fakeOcrEngine);
    const controller = new OcrController(useCase, 512);

    const app = express();
    app.post("/api/ocr/process", createAadhaarUploadMiddleware(512), controller.process);
    app.use(errorHandler);

    await new Promise<void>((resolve) => {
      server = app.listen(0, () => resolve());
    });
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  it("processes valid front and back Aadhaar images and returns parsedData", async () => {
    nextFrontText =
      "Government of India\nRohan Sharma\nDOB: 05/11/1997\nMALE\n2345 6789 1238";
    nextBackText =
      "Address: S/O Raj Sharma, NRI Complex, Sector-56, Navi Mumbai 400706\n2345 6789 1238";

    const form = new FormData();
    form.append(
      "front",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "front.png",
    );
    form.append(
      "back",
      new Blob([new Uint8Array(VALID_JPEG_HEADER_BYTES)], { type: "image/jpeg" }),
      "back.jpg",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as {
      success: boolean;
      data: { parsedData: { name: string; uid: string; pincode: string; isUidSame: boolean } };
    };

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.parsedData.name, "Rohan Sharma");
    assert.equal(body.data.parsedData.uid, "2345 6789 1238");
    assert.equal(body.data.parsedData.pincode, "400706");
    assert.equal(body.data.parsedData.isUidSame, true);
  });

  it("returns 400 when back image is missing", async () => {
    const form = new FormData();
    form.append(
      "front",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "front.png",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as { success: boolean; errors?: Array<{ field: string }> };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.errors?.[0]?.field, "back");
  });

  it("returns 400 when uploaded bytes do not match image magic bytes", async () => {
    const form = new FormData();
    form.append("front", new Blob(["not actually an image"], { type: "image/jpeg" }), "fake.jpg");
    form.append(
      "back",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "back.png",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as { success: boolean };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  });

  it("returns 400 for unsupported MIME type", async () => {
    const form = new FormData();
    form.append("front", new Blob(["hello"], { type: "text/plain" }), "note.txt");
    form.append(
      "back",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "back.png",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as { success: boolean };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  });

  it("returns 400 when file exceeds maxFileSizeBytes", async () => {
    const oversized = Buffer.concat([VALID_PNG_BYTES, Buffer.alloc(600)]);
    const form = new FormData();
    form.append("front", new Blob([new Uint8Array(oversized)], { type: "image/png" }), "big.png");
    form.append(
      "back",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "back.png",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as { success: boolean };

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  });

  it("returns 422 when OCR output has no recognizable Aadhaar fields", async () => {
    nextFrontText = "??? ###";
    nextBackText = "unreadable noise";

    const form = new FormData();
    form.append(
      "front",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "front.png",
    );
    form.append(
      "back",
      new Blob([new Uint8Array(VALID_PNG_BYTES)], { type: "image/png" }),
      "back.png",
    );

    const response = await fetch(`${baseUrl}/api/ocr/process`, {
      method: "POST",
      body: form,
    });
    const body = (await response.json()) as { success: boolean };

    assert.equal(response.status, 422);
    assert.equal(body.success, false);
  });
});
