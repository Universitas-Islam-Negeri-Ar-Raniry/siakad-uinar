import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { formatWithPrettier, generatedHeader, pruneStaleGeneratedFiles } from "./lib/generated-files";

const GENERATED_TAG = "prisma-type-service.ts";

const log = (message: string) => {
   console.log(`[generate-prisma-service] ${message}`);
};

const convertSnakeToPascalCase = (value: string) => {
   return value
      .split("_")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("");
};

const normalizeEnumTypeName = (name: string) => {
   return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

const MODEL_BLOCK_REGEX = (modelName: string) => new RegExp(`model\\s+${modelName}\\s*\\{([\\s\\S]*?)\\n\\}`, "m");
const MODEL_NAME_REGEX = /^model\s+(\w+)\s*\{/gm;
const ENUM_NAME_REGEX = /^enum\s+(\w+)\s*\{/gm;

type OutputKind = "type";

type GeneratorOptions = {
   modelName: string;
   schema: string;
   outputKind?: OutputKind;
};

type GeneratorFromFileOptions = {
   modelName: string;
   schemaPath?: string;
   outputKind?: OutputKind;
};

type WriteGeneratedTypeOptions = GeneratorFromFileOptions & {
   outputPath: string;
};

type PrismaField = {
   name: string;
   prismaType: string;
   isOptional: boolean;
   isArray: boolean;
};

const PRISMA_TO_TS_TYPE: Record<string, string> = {
   String: "string",
   Boolean: "boolean",
   Int: "number",
   BigInt: "bigint",
   Float: "number",
   Decimal: "number",
   DateTime: "Date",
   Json: "unknown",
   Bytes: "Uint8Array",
};

const normalizeFieldType = (rawType: string) => {
   const isArray = rawType.endsWith("[]");
   const isOptional = rawType.endsWith("?");

   let prismaType = rawType;

   if (isArray) {
      prismaType = prismaType.slice(0, -2);
   }

   if (isOptional) {
      prismaType = prismaType.slice(0, -1);
   }

   return {
      prismaType,
      isOptional,
      isArray,
   };
};

const parseModelFields = (modelBody: string): PrismaField[] => {
   return modelBody
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .filter((line) => !line.startsWith("//"))
      .filter((line) => !line.startsWith("@@"))
      .map((line) => line.replace(/\s+/g, " "))
      .map((line) => {
         const [name, rawType] = line.split(" ");

         if (!name || !rawType || name.startsWith("@")) {
            return null;
         }

         const { prismaType, isOptional, isArray } = normalizeFieldType(rawType);

         return {
            name,
            prismaType,
            isOptional,
            isArray,
         };
      })
      .filter((field): field is PrismaField => field !== null);
};

const mapPrismaTypeToTs = (prismaType: string) => {
   if (prismaType.startsWith("Unsupported(")) {
      return "unknown";
   }

   return PRISMA_TO_TS_TYPE[prismaType] ?? normalizeEnumTypeName(prismaType);
};

const renderTypeBody = (fields: PrismaField[]) => {
   return fields
      .map((field) => {
         const tsType = mapPrismaTypeToTs(field.prismaType);
         // const finalType = field.isArray ? `${convertSnakeToPascalCase(tsType)}[]` : tsType;

         const normalizedType = field.prismaType in PRISMA_TO_TS_TYPE ? tsType : convertSnakeToPascalCase(tsType);

         const finalType = field.isArray ? `${normalizedType}[]` : normalizedType;
         // Kolom opsional Prisma (`Int?`) bisa bernilai null di database, bukan hanya tidak diisi.
         const optionalMarker = field.isOptional ? "?" : "";
         const nullableSuffix = field.isOptional && !field.isArray ? " | null" : "";

         return `   ${field.name}${optionalMarker}: ${finalType}${nullableSuffix};`;
      })
      .join("\n");
};

const extractNames = (schema: string, regex: RegExp) => {
   return Array.from(schema.matchAll(regex)).map((match) => match[1]);
};

const getReferencedCustomTypes = (fields: PrismaField[], modelName: string) => {
   return Array.from(
      new Set(
         fields
            .map((field) => field.prismaType)
            .filter((prismaType) => !(prismaType in PRISMA_TO_TS_TYPE))
            .filter((prismaType) => !prismaType.startsWith("Unsupported("))
            .filter((prismaType) => prismaType !== modelName),
      ),
   ).sort((left, right) => left.localeCompare(right));
};

const renderImports = (referencedTypes: string[]) => {
   if (referencedTypes.length === 0) {
      return "";
   }

   return `${referencedTypes
      .map((typeName) => {
         const normalizedName = normalizeEnumTypeName(typeName);
         return `import type { ${convertSnakeToPascalCase(normalizedName)} } from "./${normalizedName.toLowerCase()}";`;
      })
      .join("\n")}\n\n`;
};

const getPayloadOmitKeys = (fields: PrismaField[], enumNames: string[]) => {
   return fields
      .filter((field) => {
         if (field.name === "id") {
            return true;
         }

         if (field.prismaType.startsWith("Unsupported(")) {
            return false;
         }

         const isScalarType = field.prismaType in PRISMA_TO_TS_TYPE;
         const isEnumType = enumNames.includes(field.prismaType);

         return !isScalarType && !isEnumType;
      })
      .map((field) => field.name);
};

const renderPayloadType = (modelName: string, payloadOmitKeys: string[]) => {
   if (payloadOmitKeys.length === 0) {
      return "";
   }

   const omitKeys = payloadOmitKeys.map((key) => `"${key}"`).join(" | ");

   return `\n\nexport type ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))}Payload = Omit<\n   ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))},\n   ${omitKeys}\n>;`;
};

const generatePrismaModelType = ({ modelName, schema }: GeneratorOptions) => {
   const modelMatch = schema.match(MODEL_BLOCK_REGEX(modelName));

   if (!modelMatch) {
      throw new Error(`Model "${modelName}" tidak ditemukan di schema Prisma.`);
   }

   const [, modelBody] = modelMatch;

   const fields = parseModelFields(modelBody);

   const typeBody = renderTypeBody(fields);

   const enumNames = extractNames(schema, ENUM_NAME_REGEX);

   const referencedTypes = getReferencedCustomTypes(fields, modelName);

   const imports = renderImports(referencedTypes);

   const payloadOmitKeys = getPayloadOmitKeys(fields, enumNames);

   const payloadType = renderPayloadType(modelName, payloadOmitKeys);

   const baseType = `${imports}export interface ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))} {\n${typeBody}\n}${payloadType}`;

   return `${baseType}`;
};

const generatePrismaModelTypeFromFile = ({
   modelName,
   schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma"),
   outputKind = "type",
}: GeneratorFromFileOptions) => {
   log(`Membaca schema dari: ${schemaPath}`);

   const schema = readFileSync(schemaPath, "utf8");

   log(`Generate type untuk model: ${modelName}`);

   return generatePrismaModelType({
      modelName,
      schema,
      outputKind,
   });
};

const resolveOutputFilePath = (modelName: string, outputPath: string) => {
   const resolvedPath = path.resolve(process.cwd(), outputPath);
   const extension = path.extname(resolvedPath);

   if (extension === ".ts" || extension === ".d.ts") {
      return resolvedPath;
   }

   return path.join(resolvedPath, `${modelName.toLowerCase()}.ts`);
};

const writeGeneratedPrismaModelTypeToFile = ({ modelName, schemaPath, outputPath }: WriteGeneratedTypeOptions) => {
   log(`Generate model: ${modelName}`);

   const content = generatePrismaModelTypeFromFile({
      modelName,
      schemaPath,
   });

   const resolvedOutputPath = resolveOutputFilePath(modelName, outputPath);

   log(`Menulis file ke: ${resolvedOutputPath}`);

   mkdirSync(path.dirname(resolvedOutputPath), {
      recursive: true,
   });

   writeFileSync(resolvedOutputPath, `${generatedHeader(GENERATED_TAG)}${content}\n`, "utf8");

   log(`File berhasil ditulis: ${path.basename(resolvedOutputPath)}`);

   return resolvedOutputPath;
};

const generateAllPrismaModelNamesFromFile = (schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma")) => {
   const schema = readFileSync(schemaPath, "utf8");

   return extractNames(schema, MODEL_NAME_REGEX);
};

const writeAllGeneratedPrismaModelTypesToFile = ({
   schemaPath = path.resolve(process.cwd(), "prisma/schema.prisma"),
   outputKind = "type",
   outputPath,
}: Omit<WriteGeneratedTypeOptions, "modelName">) => {
   const modelNames = generateAllPrismaModelNamesFromFile(schemaPath);

   log(`Ditemukan ${modelNames.length} model`);

   const savedPaths = modelNames.map((modelName, index) => {
      log(`[${index + 1}/${modelNames.length}] Processing: ${modelName}`);

      return writeGeneratedPrismaModelTypeToFile({
         modelName,
         schemaPath,
         outputKind,
         outputPath,
      });
   });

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

   log(`CLI started with args: ${args.join(" ")}`);

   const outFlagIndex = args.findIndex((arg) => arg === "--out");
   const outputPath = outFlagIndex >= 0 ? args[outFlagIndex + 1] : undefined;

   if (outFlagIndex >= 0) {
      args.splice(outFlagIndex, 2);
   }

   const positionalArgs = args.filter((arg) => !arg.startsWith("--"));
   const outputKind = "type";
   const modelName = positionalArgs.find((arg) => arg !== "type" && arg !== "interface");

   if (outputPath) {
      log(`Output mode aktif: ${outputPath}`);
   }

   if (outFlagIndex >= 0 && !outputPath) {
      throw new Error("Path file untuk --out wajib diisi.");
   }

   if (!modelName && !outputPath) {
      throw new Error("Gunakan: bun scripts/generate-type.ts <model_name> [type] [--out path/file.ts]");
   }

   if (outputPath) {
      if (!modelName) {
         const savedPaths = writeAllGeneratedPrismaModelTypesToFile({
            outputKind,
            outputPath,
         });

         log(`${savedPaths.length} file berhasil disimpan ke ${path.resolve(process.cwd(), outputPath)}`);
         return;
      }

      const savedPath = writeGeneratedPrismaModelTypeToFile({
         modelName,
         outputKind,
         outputPath,
      });

      formatWithPrettier([savedPath]);

      log(`Type berhasil disimpan ke ${savedPath}`);
      return;
   }

   if (!modelName) {
      throw new Error("Nama model atau enum wajib diisi bila tidak memakai --out.");
   }

   const result = generatePrismaModelTypeFromFile({
      modelName,
      outputKind,
   });

   log(result);
};

if (require.main === module) {
   runCli();
}
