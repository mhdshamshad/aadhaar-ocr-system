import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT) || 3005,
  NODE_ENV: process.env.NODE_ENV || "development",
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5176",
};
