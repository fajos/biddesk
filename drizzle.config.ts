import "dotenv/config";
import { defineConfig } from "drizzle-kit";

const dbUrl = process.env.DATABASE_URL || "file:biddesk.db";
const isTurso = dbUrl.startsWith("libsql://") || dbUrl.startsWith("https://");

export default defineConfig(
  isTurso
    ? {
        schema: "./lib/schema.ts",
        out: "./drizzle",
        dialect: "turso",
        dbCredentials: {
          url: dbUrl,
          authToken: process.env.DATABASE_AUTH_TOKEN,
        },
      }
    : {
        schema: "./lib/schema.ts",
        out: "./drizzle",
        dialect: "sqlite",
        dbCredentials: {
          url: dbUrl,
        },
      }
);
