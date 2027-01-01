import { useState } from "react";
import { Skeleton } from "boneyard-js/react";
import { Search } from "lucide-react";
import { GagalMemuat } from "@/components/gagal-memuat";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { useGetQuery } from "@/hooks/use-get-query";
import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { cn, joinNullable } from "@/lib/utils";
import { endpoint } from "../utils";

type FakultasOpsi = Pick<Fakultas, "id" | "nama"> & {
   program_studi: Array<
      Pick<ProgramStudi, "id" | "kode" | "nama" | "status"> & { tingkat_pend: Pick<ProgramStudi["tingkat_pend"], "jenjang"> }
   >;
};

type Props = {
   value: string[];
   onChange: (value: string[]) => void;
   error: string;
};

const namaProdi = (prodi: FakultasOpsi["program_studi"][number]) => joinNullable(prodi.tingkat_pend.jenjang, prodi.nama);

export function PilihanProgramStudi({ value, onChange, error }: Props) {
   const {
      results: daftar,
      isLoading,
      error: gagal,
      refetch,
   } = useGetQuery<FakultasOpsi>({
      endpoint: `${endpoint}/opsi/program-studi`,
      usePagination: false,
   });
   const [cari, setCari] = useState("");

   if (gagal) {
      return <GagalMemuat title="Daftar program studi" onRetry={() => void refetch()} />;
   }

   const terpilih = new Set(value);
   const kataKunci = cari.trim().toLowerCase();
   const tampil = daftar
      .map((fakultas) => ({
         ...fakultas,
         program_studi: fakultas.program_studi.filter((prodi) => `${namaProdi(prodi)} ${prodi.kode}`.toLowerCase().includes(kataKunci)),
      }))
      .filter((fakultas) => fakultas.program_studi.length > 0);

   const ubah = (ids: string[], pilih: boolean) => {
      const baru = new Set(value);
      ids.forEach((id) => (pilih ? baru.add(id) : baru.delete(id)));
      onChange([...baru]);
   };

   return (
      <FieldSet className={cn("mt-6 min-w-0 gap-4", error && "rounded-md border border-destructive p-3")}>
         <FieldLegend className="mb-1">Program Studi</FieldLegend>
         <FieldDescription>Operator hanya menangani mahasiswa dari program studi yang dipilih di sini.</FieldDescription>

         {error && <FieldError>{error}</FieldError>}

         <Skeleton
            loading={isLoading}
            name="pengguna_forms_program_studi"
            fallback={<p className="text-sm text-muted-foreground">Memuat daftar program studi...</p>}
         >
            <div className="flex flex-col gap-4">
               <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <InputGroup className="sm:max-w-sm">
                     <InputGroupInput
                        type="search"
                        aria-label="Cari program studi"
                        placeholder="Cari nama atau kode program studi"
                        value={cari}
                        onChange={(event) => setCari(event.target.value)}
                     />
                     <InputGroupAddon>
                        <Search />
                     </InputGroupAddon>
                  </InputGroup>
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                     {terpilih.size} program studi dipilih
                  </p>
               </div>

               {tampil.length === 0 && (
                  <p className="rounded-2xl border p-4 text-sm text-muted-foreground">
                     {kataKunci ? "Tidak ada program studi yang cocok dengan pencarian." : "Belum ada program studi yang terdaftar."}
                  </p>
               )}

               {tampil.map((fakultas) => {
                  const ids = fakultas.program_studi.map((prodi) => prodi.id);
                  const jumlah = ids.filter((id) => terpilih.has(id)).length;
                  const semua = jumlah === ids.length;

                  return (
                     <div key={fakultas.id} role="group" aria-label={fakultas.nama} className="rounded-2xl border">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
                           <p className="min-w-0 text-sm font-medium">
                              {fakultas.nama}{" "}
                              <span className="font-normal whitespace-nowrap text-muted-foreground">
                                 ({jumlah} dari {ids.length})
                              </span>
                           </p>
                           <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              aria-label={`${semua ? "Batalkan" : "Pilih"} semua program studi ${fakultas.nama}${kataKunci ? " yang tampil" : ""}`}
                              onClick={() => ubah(ids, !semua)}
                           >
                              {semua ? "Batalkan semua" : kataKunci ? "Pilih yang tampil" : "Pilih semua"}
                           </Button>
                        </div>
                        <div className="grid gap-x-4 gap-y-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                           {fakultas.program_studi.map((prodi) => (
                              <Field key={prodi.id} orientation="horizontal">
                                 <Checkbox
                                    id={`pengguna-prodi-${prodi.id}`}
                                    checked={terpilih.has(prodi.id)}
                                    onCheckedChange={(checked) => ubah([prodi.id], checked === true)}
                                 />
                                 <FieldContent>
                                    <FieldLabel htmlFor={`pengguna-prodi-${prodi.id}`} className="flex-wrap font-normal">
                                       {namaProdi(prodi)}
                                       {prodi.status === "TIDAK_AKTIF" && <Badge variant="outline">Tidak aktif</Badge>}
                                    </FieldLabel>
                                 </FieldContent>
                              </Field>
                           ))}
                        </div>
                     </div>
                  );
               })}
            </div>
         </Skeleton>
      </FieldSet>
   );
}
