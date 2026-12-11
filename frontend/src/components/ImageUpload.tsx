import { useId, useRef } from "react";

interface ImageUploadProps {
  label: string;
  preview?: string;
  disabled?: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
}

export default function ImageUpload({
  label,
  preview,
  disabled = false,
  onPick,
  onRemove,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  return (
    <div>
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files[0];
          if (file && !disabled) onPick(file);
        }}
        className="relative flex aspect-[1.6] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-muted"
      >
        {preview ? (
          <>
            <img
              src={preview}
              alt={`${label} preview`}
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="absolute right-2 top-2 rounded-md border bg-background px-2.5 py-1 text-xs font-medium shadow-sm hover:bg-muted disabled:opacity-40"
            >
              Remove
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="h-full w-full text-sm text-muted-foreground hover:bg-muted/60 disabled:opacity-40"
          >
            <span className="font-medium text-primary">Click to upload</span> or
            drag and drop
            <span className="mt-1 block text-xs">
              JPG, PNG or WebP, up to 5 MB
            </span>
          </button>
        )}
      </div>
      <input
        id={inputId}
        type="file"
        ref={inputRef}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onPick(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
