import { defineConfig, env } from "prisma/config";

try {
  process.loadEnvFile?.();
} catch {
  // .env missing — rely on real environment variables
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
