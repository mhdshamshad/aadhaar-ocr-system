import type { Request, Response } from "express";
import { BadRequestError } from "../../shared/errors.js";
import { ApiResponse } from "../../shared/ApiResponse.js";
import type { IAadhaarController } from "./interface/IAadhaarController.js";
import type { IAadhaarService } from "./interface/IAadhaarService.js";

export class AadhaarController implements IAadhaarController {
  constructor(private readonly aadhaarService: IAadhaarService) {}

  processAadhaar = async (req: Request, res: Response): Promise<void> => {
    const files = req.files;
    if (!files || Array.isArray(files)) {
      throw new BadRequestError("Aadhaar front and back images are required.");
    }
    const front = files.front?.[0];
    const back = files.back?.[0];
    if (!front) {
      throw new BadRequestError("Aadhaar front image is required.");
    }
    if (!back) {
      throw new BadRequestError("Aadhaar back image is required.");
    }
    const data = await this.aadhaarService.process(front.buffer, back.buffer);
    res.status(200).json(ApiResponse.success(data, "Parsed Successfully"));
  };
}
