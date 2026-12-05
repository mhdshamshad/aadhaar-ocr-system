/**
 * Base class for pure domain/business-rule errors.
 * Kept completely independent of HTTP status codes and Express.
 */
export class DomainError extends Error {
  public readonly code: string;

  constructor(message: string, code = "DOMAIN_ERROR") {
    super(message);
    this.name = new.target.name;
    this.code = code;
  }
}

export class InvalidAadhaarInputError extends DomainError {
  constructor(message: string) {
    super(message, "INVALID_AADHAAR_INPUT");
  }
}

export class OcrProcessingError extends DomainError {
  constructor(message: string) {
    super(message, "OCR_PROCESSING_ERROR");
  }
}
