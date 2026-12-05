import app from "./app.js";
import { env } from "./infrastructure/config/env.js";

app.listen(env.PORT, () => {
  console.log(`Aadhaar OCR API listening on http://localhost:${env.PORT}`);
});
