import { useState } from "react";
import { toast } from "sonner";
import { Header } from "./components/layout/Header";
import { getApiErrorMessage } from "./lib/api";
import { getApiStatus } from "./services/system.service";
import type { ApiInfo, ApiResponse } from "./types/api";

export default function App() {
  const [response, setResponse] = useState<ApiResponse<ApiInfo> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleCheckApi() {
    setIsLoading(true);
    setResponse(null);

    try {
      const body = await getApiStatus();
      setResponse(body);
      toast.success(body.message);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <p className="text-sm font-medium text-primary">PROJECT STATUS</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Backend API
        </h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          The backend is contacted only when you click the button.
        </p>

        <section className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <button
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            onClick={handleCheckApi}
            disabled={isLoading}
          >
            {isLoading ? "Loading…" : "Get API response"}
          </button>

          {response && (
            <div className="mt-6" aria-live="polite">
              <p id="api-response-heading" className="font-medium text-card-foreground">
                {response.message}
              </p>
              {response.data && (
                <p className="mt-1 text-sm text-muted-foreground">
                  Health endpoint: {response.data.endpoints.health}
                </p>
              )}
              <pre
                role="region"
                aria-labelledby="api-response-heading"
                tabIndex={0}
                className="mt-4 overflow-x-auto rounded-lg bg-muted p-4 text-xs leading-5 text-muted-foreground"
              >
                <code>{JSON.stringify(response, null, 2)}</code>
              </pre>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
