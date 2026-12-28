import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { formatWithPrettier, generatedHeader, pruneStaleGeneratedFiles } from "./lib/generated-files";

const GENERATED_TAG = "prisma-enum.ts";

const ENUM_BLOCK_REGEX = (enumName: string) => new RegExp(`enum\\s+${enumName}\\s*\\{([\\s\\S]*?)\\n\\}`, "m");
const ENUM_NAME_REGEX = /^enum\s+(\w+)\s*\{/gm;

const extractNames = (schema: string, regex: RegExp) => {
   return Array.from(schema.matchAll(regex)).map((match) => match[1]);
};

type GeneratorOptions = {
   enumName: string;
   schema: string;
};

type GeneratorFromFileOptions = {
   enumName: string;
   schemaPath?: string;
};

type WriteGeneratedEnumOptions = GeneratorFromFileOptions & {
   outputPath: string;
};

const parseEnumValues = (enumBody: string): string[] => {
   return enumBody
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .filter((line) => !line.startsWith("//"))
      .filter((line) => !line.startsWith("@@"))
      .map((line) => line.replace(/\s+/g, " "))
      .map((line) => line.split(" ")[0])
      .filter((value): value is string => value.length > 0);
};

function snakeToPascalCase(value: string): string {
   return value
      .split("_")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("");
}

const generatePrismaEnumType = ({ enumName, schema }: GeneratorOptions) => {
   const enumMatch = schema.match(ENUM_BLOCK_REGEX(enumName));

   if (!enumMatch) {
      throw new Error(`Enum "${enumName}" tidak ditemukan di schema Prisma.`);
   }

   const [, enumBody] = enumMatch;
   const values = parseEnumValues(enumBody);

   if (values.length === 0) {
      throw new Error(`Enum "${enumName}" tidak memiliki nilai.`);
   }

   const enumBodyText = values.map((value) => `   ${value}: "${value}",`).join("\n");

   return `export const ${enumName} = {\n${enumBodyText}\n} as const;\n\n
      export type ${snakeToPascalCase(enumName)} = (typeof ${enumName})[keyof typeof ${enumName}];   
   `;
};

const generatePrismaEnumTypeFromFile = ({
   enumName,
   schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma"),
}: GeneratorFromFileOptions) => {
   const schema = readFileSync(schemaPath, "utf8");

   return generatePrismaEnumType({
      enumName,
      schema,
   });
};

const resolveOutputFilePath = (enumName: string, outputPath: string) => {
   const resolvedPath = path.resolve(process.cwd(), outputPath);
   const extension = path.extname(resolvedPath);

   if (extension === ".ts" || extension === ".d.ts") {
      return resolvedPath;
   }

   return path.join(resolvedPath, `${enumName}.ts`);
};

const writeGeneratedPrismaEnumTypeToFile = ({ enumName, schemaPath, outputPath }: WriteGeneratedEnumOptions) => {
   const content = generatePrismaEnumTypeFromFile({
      enumName,
      schemaPath,
   });

   const resolvedOutputPath = resolveOutputFilePath(enumName.toLowerCase(), outputPath);

   mkdirSync(path.dirname(resolvedOutputPath), {
      recursive: true,
   });

   writeFileSync(resolvedOutputPath, `${generatedHeader(GENERATED_TAG)}${content}\n`, "utf8");

   return resolvedOutputPath;
};

const generateAllPrismaEnumNamesFromFile = (schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma")) => {
   const schema = readFileSync(schemaPath, "utf8");

   return extractNames(schema, ENUM_NAME_REGEX);
};

const writeAllGeneratedPrismaEnumTypesToFile = ({
   schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma"),
   outputPath,
}: Omit<WriteGeneratedEnumOptions, "enumName">) => {
   const enumNames = generateAllPrismaEnumNamesFromFile(schemaPath);

   const savedPaths = enumNames.map((enumName) =>
      writeGeneratedPrismaEnumTypeToFile({
         enumName,
         schemaPath,
         outputPath,
      }),
   );

   finalizeGeneratedFiles(savedPaths, outputPath);

   return savedPaths;
};

const finalizeGeneratedFiles = (savedPaths: string[], outputPath: string) => {
   const outputDir = path.resolve(process.cwd(), outputPath);

   if (!path.extname(outputDir)) {
      for (const removedPath of pruneStaleGeneratedFiles(outputDir, GENERATED_TAG, savedPaths)) {
         console.log(`Hapus file usang: ${path.relative(process.cwd(), removedPath)}`);
      }
   }

   formatWithPrettier(savedPaths);
};

const runCli = () => {
   const [, , ...rawArgs] = process.argv;
   const args = [...rawArgs];
   const outFlagIndex = args.findIndex((arg) => arg === "--out");
   const outputPath = outFlagIndex >= 0 ? args[outFlagIndex + 1] : undefined;

   if (outFlagIndex >= 0) {
      args.splice(outFlagIndex, 2);
   }

   const positionalArgs = args.filter((arg) => !arg.startsWith("--"));
   const enumName = positionalArgs.find((arg) => arg !== "enum");

   if (outFlagIndex >= 0 && !outputPath) {
      throw new Error("Path file untuk --out wajib diisi.");
   }

   if (!enumName && !outputPath) {
      throw new Error("Gunakan: bun scripts/prisma-enum.ts <enum_name> [--out path/file.ts]");
   }

   if (outputPath) {
      if (!enumName) {
         const savedPaths = writeAllGeneratedPrismaEnumTypesToFile({
            outputPath,
         });

         console.log(`${savedPaths.length} file berhasil disimpan ke ${path.resolve(process.cwd(), outputPath)}`);
         return;
      }

      const savedPath = writeGeneratedPrismaEnumTypeToFile({
         enumName,
         outputPath,
      });

      formatWithPrettier([savedPath]);

      console.log(`Enum berhasil disimpan ke ${savedPath}`);
      return;
   }

   if (!enumName) {
      throw new Error("Nama enum wajib diisi bila tidak memakai --out.");
   }

   const result = generatePrismaEnumTypeFromFile({
      enumName,
   });

   console.log(result);
};

if (require.main === module) {
   runCli();
}
