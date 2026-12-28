import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as path from "node:path";
import { formatWithPrettier, generatedHeader, pruneStaleGeneratedFiles } from "./lib/generated-files";

const GENERATED_TAG = "prisma-type.ts";

const log = (message: string) => {
   console.log(`[generate-prisma-module] ${message}`);
};

const convertSnakeToPascalCase = (value: string) => {
   return value
      .split("_")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join("");
};

const convertSnakeToCamelCase = (value: string) => {
   const pascalCase = convertSnakeToPascalCase(value);

   return pascalCase.charAt(0).toLowerCase() + pascalCase.slice(1);
};

const normalizeEnumTypeName = (name: string) => {
   return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
};

const MODEL_BLOCK_REGEX = (modelName: string) => new RegExp(`model\\s+${modelName}\\s*\\{([\\s\\S]*?)\\n\\}`, "m");
const MODEL_NAME_REGEX = /^model\s+(\w+)\s*\{/gm;
const ENUM_NAME_REGEX = /^enum\s+(\w+)\s*\{/gm;
const NUMERIC_TYPES = ["Int", "Float", "Decimal", "BigInt"];
const DATE_TYPES = ["DateTime"];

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
   defaultValue?: string;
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

const FIELD_REGEX = /^(\w+)\s+([\w\[\]\?]+)(?:.*?@default\((.*?)\))?/;

const parseModelFields = (modelBody: string): PrismaField[] => {
   return modelBody
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .filter((line) => !line.startsWith("//"))
      .filter((line) => !line.startsWith("@@"))
      .map((line) => line.replace(/\s+/g, " "))
      .map((line): PrismaField | null => {
         const match = line.match(FIELD_REGEX);

         if (!match) {
            return null;
         }

         const [, name, rawType, defaultValue] = match;

         const { prismaType, isOptional, isArray } = normalizeFieldType(rawType);

         return {
            name,
            prismaType,
            isOptional,
            isArray,
            defaultValue,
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
         const optionalMarker = field.isOptional ? "?" : "";

         return `   ${field.name}${optionalMarker}: ${finalType};`;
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

const renderImports = (referencedTypes: string[], needsTransformer: boolean) => {
   const typeImports = referencedTypes
      .map((typeName) => {
         const normalizedName = normalizeEnumTypeName(typeName);

         return `import type { ${convertSnakeToPascalCase(normalizedName)} } from "./${normalizedName.toLowerCase()}";`;
      })
      .join("\n");

   const transformerImport = needsTransformer ? `\nimport { createFormTransformer } from "../createFormTransformer";` : "";

   if (!typeImports && !transformerImport) {
      return "";
   }

   return `${typeImports}${transformerImport}\n\n`;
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
      // Model tanpa id/relasi: payload sama dengan model, tetap diekspor karena dipakai mapper FormValues.
      const typeName = convertSnakeToPascalCase(normalizeEnumTypeName(modelName));
      return `\n\nexport type ${typeName}Payload = ${typeName};`;
   }

   const omitKeys = payloadOmitKeys.map((key) => `"${key}"`).join(" | ");

   return `\n\nexport type ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))}Payload = Omit<\n   ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))},\n   ${omitKeys}\n>;`;
};

const getPayloadFields = (fields: PrismaField[], enumNames: string[]) => {
   return fields.filter((field) => {
      if (field.name === "id") {
         return false;
      }

      if (field.prismaType.startsWith("Unsupported(")) {
         return false;
      }

      const isScalarType = field.prismaType in PRISMA_TO_TS_TYPE;
      const isEnumType = enumNames.includes(field.prismaType);

      return isScalarType || isEnumType;
   });
};

const mapPrismaFieldToFormType = (field: PrismaField, enumNames: string[]) => {
   if (field.isArray) {
      if (field.prismaType === "Json") {
         return "unknown[]";
      }

      return "string[]";
   }

   if (field.prismaType === "Boolean") {
      return "boolean";
   }

   if (field.prismaType === "Json") {
      return "unknown";
   }

   if (field.prismaType === "Bytes") {
      return "Uint8Array";
   }

   if (enumNames.includes(field.prismaType)) {
      return "string";
   }

   return "string";
};

// Default berupa fungsi (now(), autoincrement(), dbgenerated(...)) diisi database, bukan form.
const isFunctionDefault = (defaultValue: string) => /^\w+\(/.test(defaultValue);

const renderFormValueDefault = (field: PrismaField) => {
   if (field.defaultValue && !isFunctionDefault(field.defaultValue)) {
      if (field.prismaType === "Boolean") {
         return field.defaultValue.toLowerCase();
      }

      // Default teks di schema Prisma sudah berkutip, mis. @default("DRAF").
      if (field.defaultValue.startsWith('"')) {
         return field.defaultValue;
      }

      return `"${field.defaultValue}"`;
   }

   if (field.isArray) {
      return "[]";
   }

   if (field.prismaType === "Boolean") {
      return "false";
   }

   if (field.prismaType === "Json") {
      return "null";
   }

   if (field.prismaType === "Bytes") {
      return "new Uint8Array()";
   }

   return `""`;
};

const renderFormValueMapper = (modelName: string, field: PrismaField, enumNames: string[]) => {
   const accessor = `value?.${field.name}`;

   if (field.isArray) {
      if (field.prismaType === "Json") {
         return `Array.isArray(${accessor}) ? ${accessor} : []`;
      }

      return `Array.isArray(${accessor}) ? ${accessor}.map((item) => String(item)) : []`;
   }

   if (field.prismaType === "Boolean") {
      return `Boolean(${accessor})`;
   }

   if (field.prismaType === "Json") {
      return `${accessor} ?? null`;
   }

   if (field.prismaType === "Bytes") {
      return `${accessor} ?? new Uint8Array()`;
   }

   if (DATE_TYPES.includes(field.prismaType)) {
      return `${convertSnakeToCamelCase(modelName)}FormatDateValue(${accessor})`;
   }

   if (NUMERIC_TYPES.includes(field.prismaType) || enumNames.includes(field.prismaType) || field.prismaType === "String") {
      return `String(${accessor} ?? "")`;
   }

   return `String(${accessor} ?? "")`;
};

const renderFormHelpers = (modelName: string, fields: PrismaField[], enumNames: string[]) => {
   const payloadFields = getPayloadFields(fields, enumNames);

   if (payloadFields.length === 0) {
      return "";
   }

   const modelTypeName = convertSnakeToPascalCase(normalizeEnumTypeName(modelName));
   const modelNameCamelCase = convertSnakeToCamelCase(modelName);
   const hasDateFields = payloadFields.some((field) => DATE_TYPES.includes(field.prismaType));

   const dateHelper = hasDateFields
      ? `\n\nconst ${modelNameCamelCase}FormatDateValue = (value: unknown) => {\n   if (!value) {\n      return "";\n   }\n\n   if (value instanceof Date) {\n      return value.toISOString().slice(0, 10);\n   }\n\n   return String(value).slice(0, 10);\n};`
      : "";

   const formValuesBody = payloadFields.map((field) => `   ${field.name}: ${mapPrismaFieldToFormType(field, enumNames)};`).join("\n");

   const defaultsBody = payloadFields.map((field) => `   ${field.name}: ${renderFormValueDefault(field)},`).join("\n");

   const mapperBody = payloadFields.map((field) => `   ${field.name}: ${renderFormValueMapper(modelName, field, enumNames)},`).join("\n");

   return `${dateHelper}\n\nexport interface ${modelTypeName}FormValues {\n${formValuesBody}\n}\n\nexport const ${modelNameCamelCase}FormDefaults: ${modelTypeName}FormValues = {\n${defaultsBody}\n};\n\nexport const map${modelTypeName}ToFormValues = (value: Partial<${modelTypeName}Payload> | null | undefined): ${modelTypeName}FormValues => ({\n${mapperBody}\n});`;
};

const generatePrismaFormTransformer = ({ modelName, schema }: GeneratorOptions) => {
   const modelMatch = schema.match(MODEL_BLOCK_REGEX(modelName));

   if (!modelMatch) {
      throw new Error(`Model "${modelName}" tidak ditemukan di schema Prisma.`);
   }

   const [, modelBody] = modelMatch;

   const fields = parseModelFields(modelBody);

   const enumNames = extractNames(schema, ENUM_NAME_REGEX);

   const payloadFields = getPayloadFields(fields, enumNames);

   const numericFields = payloadFields.filter((field) => NUMERIC_TYPES.includes(field.prismaType)).map((field) => `"${field.name}"`);

   const dateFields = payloadFields.filter((field) => DATE_TYPES.includes(field.prismaType)).map((field) => `"${field.name}"`);

   const nullableEnumFields = payloadFields
      .filter((field) => enumNames.includes(field.prismaType) && field.isOptional)
      .map((field) => `"${field.name}"`);

   const hasNumeric = numericFields.length > 0;
   const hasDate = dateFields.length > 0;
   const hasNullableEnum = nullableEnumFields.length > 0;

   if (!hasNumeric && !hasDate && !hasNullableEnum) {
      return "";
   }

   const parts = [];

   if (hasNumeric) {
      parts.push(`numeric: [\n      ${numericFields.join(",\n      ")}\n   ]`);
   }

   if (hasDate) {
      parts.push(`date: [\n      ${dateFields.join(",\n      ")}\n   ]`);
   }

   if (hasNullableEnum) {
      parts.push(`nullableEnum: [\n      ${nullableEnumFields.join(",\n      ")}\n   ]`);
   }

   return `\n\nexport const transform${convertSnakeToPascalCase(modelName)} = createFormTransformer<${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))}Payload>({${parts.join(",\n\n   ")}});`;
};

export const generatePrismaModelType = ({ modelName, schema }: GeneratorOptions) => {
   const modelMatch = schema.match(MODEL_BLOCK_REGEX(modelName));

   if (!modelMatch) {
      throw new Error(`Model "${modelName}" tidak ditemukan di schema Prisma.`);
   }

   const [, modelBody] = modelMatch;

   const fields = parseModelFields(modelBody);

   const typeBody = renderTypeBody(fields);

   const enumNames = extractNames(schema, ENUM_NAME_REGEX);

   const referencedTypes = getReferencedCustomTypes(fields, modelName);

   const payloadOmitKeys = getPayloadOmitKeys(fields, enumNames);

   const payloadType = renderPayloadType(modelName, payloadOmitKeys);
   const formHelpers = renderFormHelpers(modelName, fields, enumNames);

   const transformer = generatePrismaFormTransformer({
      modelName,
      schema,
   });

   const needsTransformer = Boolean(transformer);

   const imports = renderImports(referencedTypes, needsTransformer);

   const baseType = `${imports}export interface ${convertSnakeToPascalCase(normalizeEnumTypeName(modelName))} {\n${typeBody}\n}${payloadType}`;

   return `${baseType}${formHelpers}${transformer}`;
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
