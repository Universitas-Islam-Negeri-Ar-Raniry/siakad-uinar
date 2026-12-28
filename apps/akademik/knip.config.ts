import type { KnipConfig } from "knip";

const config: KnipConfig = {
   entry: ["src/main.tsx", "vite.config.ts", "doctor.config.ts"],

   project: ["src/**/*.{ts,tsx}", "src/**/*.css", "*.config.{ts,js,mjs,cjs}"],

   ignore: ["dist/**", "coverage/**", "public/**", "**/*.d.ts", "**/*.test.*", "**/*.spec.*", "**/*.stories.*"],

   ignoreDependencies: ["@types/node", "@types/react", "@types/react-dom"],

   ignoreExportsUsedInFile: true,

   include: ["files", "dependencies", "devDependencies", "exports", "types", "duplicates"],
};

export default config;
