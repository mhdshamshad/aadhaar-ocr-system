import app from "./app.js";
import { ENV } from "./config/env.js";

const server = app.listen(ENV.PORT, () => {
  console.log(`Server is Running on ${ENV.BASE_URL}`);
});