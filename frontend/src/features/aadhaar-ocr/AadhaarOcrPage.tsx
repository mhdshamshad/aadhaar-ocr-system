import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import ImageUpload from "../../components/ImageUpload";
import { getApiErrorMessage } from "../../utils/handleApiError";
import { parseAadhaar } from "./api";
import { type AadhaarData, type Side } from "./types";
import Result from "./components/Result";

interface PickedImage {
  file: File;
  preview: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export default function AadhaarOcrPage() {
  const [images, setImages] = useState<Record<Side, PickedImage | null>>({
    front: null,
    back: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aadhaarData, setAadhaarData] = useState<AadhaarData | null>(null);

  function setImage(side: Side, file: File | null) {
    const previousImage = images[side];
    if (previousImage) {
      URL.revokeObjectURL(previousImage.preview);
    }

    setImages((current) => ({
      ...current,
      [side]: file ? { file, preview: URL.createObjectURL(file) } : null,
    }));
    setError(null);
    setAadhaarData(null);
  }

  function pickImage(side: Side, file: File) {
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Only JPG, PNG, or WebP images are allowed.");
      return;
    }
    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      setError("Image must be between 1 byte and 5 MB.");
      return;
    }

    setImage(side, file);
  }

  function reset() {
    setImage("front", null);
    setImage("back", null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!images.front || !images.back) {
      setError("Please select both front and back images.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAadhaarData(null);

    try {
      const { data, success, message } = await parseAadhaar(
        images.front.file,
        images.back.file,
      );
      if (!success) {
        throw new Error(message);
      }
      setAadhaarData(data);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Extract Aadhaar details
        </h1>
        <p className="mt-2 text-muted-foreground">
          Upload clear photos of both sides of the card, then read the details
          below.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-2xl border bg-card p-6 shadow-sm sm:p-8"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <ImageUpload
              label="Front side"
              preview={images.front?.preview}
              disabled={isLoading}
              onPick={(file) => pickImage("front", file)}
              onRemove={() => setImage("front", null)}
            />
            <ImageUpload
              label="Back side"
              preview={images.back?.preview}
              disabled={isLoading}
              onPick={(file) => pickImage("back", file)}
              onRemove={() => setImage("back", null)}
            />
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="mt-6 flex items-center justify-end gap-2">
            {(images.front || images.back) && (
              <Button
                type="button"
                onClick={reset}
                disabled={isLoading}
                variant="outline"
              >
                Reset
              </Button>
            )}
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={!images.front || !images.back}
            >
              {isLoading ? "Uploading images…" : "Upload images"}
            </Button>
          </div>
        </form>

        {aadhaarData && <Result key={aadhaarData.uid} data={aadhaarData} />}
      </main>
    </div>
  );
}
