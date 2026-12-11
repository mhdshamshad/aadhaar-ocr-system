import "dotenv/config";

const port = process.env.PORT || 3005;

export const ENV = {
  PORT: port,
  BASE_URL: process.env.BASE_URL || `http://localhost:${port}`,
  CLIENT_URL: process.env.CLIENT_URL,
};