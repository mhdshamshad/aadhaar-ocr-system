import { BadRequestError } from "../../shared/errors.js";
import type { IImagePreprocessor } from "../../shared/ports/imagePreprocessor.interface.js";
import type { IOcrEngine } from "../../shared/ports/ocrEngine.interface.js";
import type { IAadhaarService } from "./interface/IAadhaarService.js";
import type { IAadhaarDataExtractor } from "./interface/IAadhaarDataExtractor.js";
import type { AadhaarData } from "./aadhaar.types.js";

export class AadhaarService implements IAadhaarService {
  constructor(
    private readonly ocrEngine: IOcrEngine,
    private readonly imagePreprocessor: IImagePreprocessor,
    private readonly aadhaarDataExtractor: IAadhaarDataExtractor,
  ) {}

  async process(frontBuffer: Buffer, backBuffer: Buffer): Promise<AadhaarData> {
    const [frontText, backText] = await Promise.all([
      this.recognizeSide(frontBuffer),
      this.recognizeSide(backBuffer),
    ]);
    const { name, dob, gender, uid, mobile } =
      this.aadhaarDataExtractor.extractFront(frontText);
    const { address, pincode, uid: backUid } =
      this.aadhaarDataExtractor.extractBack(backText);

    if (!name || !dob || !gender || !uid || !address || !pincode) {
      const missingFront = [
        !name && "Name",
        !dob && "Date of Birth",
        !gender && "Gender",
        !uid && "Aadhaar Number",
      ].filter(Boolean);
      const missingBack = [!address && "Address", !pincode && "Pincode"].filter(
        Boolean,
      );

      const problems = [
        missingFront.length && `front side (${missingFront.join(", ")})`,
        missingBack.length && `back side (${missingBack.join(", ")})`,
      ].filter(Boolean);

      throw new BadRequestError(
        `Could not read the ${problems.join(" and ")}. Please upload a clearer image.`,
      );
    }
    if (backUid !== uid) {
      throw new BadRequestError(
        "Front and back do not belong to the same person.",
      );
    }
    return { name, dob, gender, uid, mobile, address, pincode };
  }

  private async recognizeSide(image: Buffer): Promise<string> {
    const processedImage = await this.imagePreprocessor.preprocess(image);
    const result = await this.ocrEngine.recognize(processedImage);

    return result.text;
  }
}
