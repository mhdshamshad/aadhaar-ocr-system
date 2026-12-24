export interface IImagePreprocessor {
  preprocess(image: Buffer): Promise<Buffer>;
}
