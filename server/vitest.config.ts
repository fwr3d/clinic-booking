import "dotenv/config";
import { defineConfig } from "vitest/config";

// Tests use their own database, so they never touch the real one.
const url = new URL(process.env.DATABASE_URL!);
url.pathname = "/clinic_test";

export default defineConfig({
  test: {
    env: { DATABASE_URL: url.href },
    globalSetup: "./test/setup.ts",
    fileParallelism: false,
  },
});
