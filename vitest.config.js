import { config } from "dotenv";
import { defineConfig } from "vitest/config";

const env = config({ path: ".env.test" }).parsed;
if (!env?.DATABASE_URL) throw new Error("Add DATABASE_URL to .env.test");

export default defineConfig({ test: { env, testTimeout: 30000, hookTimeout: 30000 } });