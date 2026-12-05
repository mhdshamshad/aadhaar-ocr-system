import { InvalidAadhaarInputError } from "../../domain/errors/domain.error.js";
import { parseAadhaarText } from "../../domain/parsers/aadhaar.parser.js";
import type {
  ProcessAadhaarInputDto,
  ProcessAadhaarOutputDto,
} from "../dtos/process-aadhaar.dto.js";
import type { IImagePreprocessor } from "../ports/image-preprocessor.port.js";
import type { IOcrEngine } from "../ports/ocr-engine.port.js";

/**
 * Orchestrates Aadhaar OCR processing:
 * validates image buffers -> preprocesses both sides -> runs OCR -> parses structured AadhaarData.
 */
export class ProcessAadhaarOcrUseCase {
  constructor(
    private readonly imagePreprocessor: IImagePreprocessor,
    private readonly ocrEngine: IOcrEngine,
  ) {}

  async execute(input: ProcessAadhaarInputDto): Promise<ProcessAadhaarOutputDto> {
    if (!input.front?.buffer?.length || !input.back?.buffer?.length) {
      throw new InvalidAadhaarInputError(
        "Both front and back Aadhaar image buffers are required.",
      );
    }

    const [processedFront, processedBack] = await Promise.all([
      this.imagePreprocessor.preprocess(input.front.buffer),
      this.imagePreprocessor.preprocess(input.back.buffer),
    ]);

    const [frontOcr, backOcr] = await Promise.all([
      this.ocrEngine.recognize(processedFront),
      this.ocrEngine.recognize(processedBack),
    ]);

    const parsedData = parseAadhaarText(frontOcr.text, backOcr.text);

    return {
      parsedData,
      rawText: {
        front: frontOcr.text,
        back: backOcr.text,
      },
      confidence: {
        front: frontOcr.confidence,
        back: backOcr.confidence,
      },
    };
  }
}
