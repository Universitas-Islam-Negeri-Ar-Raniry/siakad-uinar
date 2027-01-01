import type { KnipConfig } from "knip";

const SERVICES = ["akademik", "administrasi", "mbkm", "mahasiswa", "pmb", "dashboard-dan-pelaporan", "dosen"];

const config: KnipConfig = {
   entry: [
      ...SERVICES.flatMap((service) => [`services/${service}/app.ts`, `services/${service}/routes.ts`]),
      "services/akademik/worker.ts",
      "scripts/*.ts",
   ],

   project: ["services/**/*.ts", "scripts/**/*.ts", "prisma/**/*.ts", "*.config.{ts,js,mjs,cjs}"],

   ignore: [
      "dist/**",
      "services/dist/**",
      "coverage/**",
      "node_modules/**",
      "prisma/generated/**",
      "prisma/migrations/**",
      "services/types/**",
      "**/*.d.ts",
      "**/*.test.ts",
      "**/*.spec.ts",
   ],

   include: ["files", "exports", "dependencies", "devDependencies", "types", "duplicates"],

   ignoreExportsUsedInFile: true,
};

export default config;
