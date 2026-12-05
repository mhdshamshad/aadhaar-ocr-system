import { ScanText } from "lucide-react";

export function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-5 py-4">
        <ScanText className="h-5 w-5 text-primary" aria-hidden="true" />
        <span className="font-semibold text-card-foreground">Aadhaar OCR</span>
      </div>
    </header>
  );
}
