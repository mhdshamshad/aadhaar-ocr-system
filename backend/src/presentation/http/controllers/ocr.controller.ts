import type { Request, Response } from "express";
import type { ProcessAadhaarOcrUseCase } from "../../../application/use-cases/process-aadhaar-ocr.usecase.js";
import { env } from "../../../infrastructure/config/env.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import { validateUploadedAadhaarFiles } from "../validators/upload.schema.js";

/**
 * HTTP controller for Aadhaar OCR endpoints.
 * Translates Express requests into application Input DTOs and formats HTTP JSON responses.
 */
export class OcrController {
  constructor(
    private readonly processAadhaarOcrUseCase: ProcessAadhaarOcrUseCase,
    private readonly maxFileSizeBytes: number = env.MAX_FILE_SIZE_MB * 1024 * 1024,
  ) {}

  process = async (req: Request, res: Response): Promise<void> => {
    const input = validateUploadedAadhaarFiles(req.files, this.maxFileSizeBytes);
    const result = await this.processAadhaarOcrUseCase.execute(input);

    res.status(200).json(
      ApiResponse.success(
        {
          parsedData: result.parsedData,
          rawText: result.rawText,
          confidence: result.confidence,
        },
        "Aadhaar card parsed successfully.",
      ),
    );
  };
}
