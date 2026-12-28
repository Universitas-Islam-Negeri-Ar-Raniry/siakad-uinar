import { expect, test } from "bun:test";
import { generatePrismaModelType } from "./prisma-type";

const schema = `enum StatusEnum {
  DRAFT
}

model contoh {
  id     String     @id
  teks   String     @default("DRAF") @db.VarChar(20)
  status StatusEnum @default(DRAFT)
  urutan Int        @default(1)
}
`;

test("nilai awal form: default teks tidak dikutip dua kali", () => {
   const hasil = generatePrismaModelType({ modelName: "contoh", schema });
   expect(hasil).toContain('   teks: "DRAF",\n   status: "DRAFT",\n   urutan: "1",');
   expect(() => new Bun.Transpiler({ loader: "ts" }).transformSync(hasil)).not.toThrow();
});

test("nilai awal form: default berupa fungsi database dikosongkan", () => {
   const hasil = generatePrismaModelType({
      modelName: "contoh",
      schema: `model contoh {
  id        String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  token     String    @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  nomor     Int       @default(autoincrement())
  create_at DateTime? @default(now()) @db.Timestamp(6)
}
`,
   });
   expect(hasil).toContain('   token: "",\n   nomor: "",\n   create_at: "",');
});
