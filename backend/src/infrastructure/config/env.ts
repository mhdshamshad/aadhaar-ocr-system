import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3005),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  CLIENT_URL: z.string().min(1).default("http://localhost:5176"),
  MAX_FILE_SIZE_MB: z.coerce.number().positive().default(5),
  OCR_LANG: z.string().min(1).default("eng"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
  console.error("Invalid environment variables:", issues);
  process.exit(1);
}

export const env = parsed.data;
