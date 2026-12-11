import os from "node:os";
import Tesseract from "tesseract.js";
import {
  IOcrEngine,
  OcrRecognition,
} from "../../shared/ports/ocrEngine.interface.js";

export class TesseractOcrEngine implements IOcrEngine {
  private worker: Promise<Tesseract.Worker> | null = null;
  private queue: Promise<void> = Promise.resolve();

  recognize(image: Buffer): Promise<OcrRecognition> {
    const result = this.queue.then(async () => {
      const worker = await this.getWorker();
      const { data } = await worker.recognize(image, {}, { blocks: true });

      const text = (data.blocks ?? [])
        .flatMap((b) => b.paragraphs)
        .flatMap((p) => p.lines)
        .map((l) =>
          l.words
            .filter((w) => w.confidence >= 50)
            .map((w) => w.text)
            .join(" "),
        )
        .filter((line) => /[a-zA-Z0-9]{2}/.test(line))
        .join("\n");

      return {
        text,
        confidence: data.confidence,
      };
    });

    this.queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  async terminate(): Promise<void> {
    await this.queue;

    const workerPromise = this.worker;
    this.worker = null;

    if (workerPromise) {
      const worker = await workerPromise;
      await worker.terminate();
    }
  }

  private getWorker(): Promise<Tesseract.Worker> {
    if (!this.worker) {
      this.worker = Tesseract.createWorker("eng", undefined, {
        cachePath: os.tmpdir(),
      })
        .then(async (worker) => {
          await worker.setParameters({
            tessedit_pageseg_mode: Tesseract.PSM.AUTO,
          });
          return worker;
        })
        .catch((err: unknown) => {
          this.worker = null;
          throw err;
        });
    }
    return this.worker;
  }
}
