import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldSet } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import QueryError from "@/components/query-error";
import { cariReferensi, galatField, pesanGalat, prodiPerguruanTinggi, usePendidikanFormOptions, useSimpan } from "@/lib/portal/api";
import { angka, labelWilayah, teks, wajib } from "@/lib/portal/form";
import type { Pendidikan, Wilayah } from "@/lib/portal/types";
import { Bagian, SelectField, TextField } from "./fields";
import SearchSelect from "./search-select";

/** Kode jenjang PDDikti pendidikan tinggi (D1–S3 Terapan). */
const isPerguruanTinggi = (id: number) => id >= 20 && id < 90;

type Sekolah = { id: string; npsn: string | null; nama: string };
type Pt = { id: string; kode: string | null; nama: string };
type ProdiPt = Awaited<ReturnType<typeof prodiPerguruanTinggi>>[number];

const cariWilayah = (q: string) => cariReferensi<Wilayah>("cari-wilayah", q);
const cariSekolah = (q: string) => cariReferensi<Sekolah>("cari-sekolah", q);
const cariPt = (q: string) => cariReferensi<Pt>("cari-perguruan-tinggi", q);
const itemWilayah = (w: Wilayah) => ({ value: w.id, label: labelWilayah(w) });
const itemSekolah = (s: Sekolah) => ({ value: s.id, label: s.npsn ? `${s.nama} (${s.npsn})` : s.nama });
const itemPt = (p: Pt) => ({ value: p.id, label: p.kode ? `${p.nama} (${p.kode})` : p.nama });

export default function PendidikanForm({
   idPendaftar,
   awal,
   terkunci,
   tanggalLahir,
   onTersimpan,
}: {
   idPendaftar: string;
   awal: Pendidikan | null;
   terkunci: boolean;
   tanggalLahir?: string | null;
   onTersimpan?: () => void;
}) {
   const opsi = usePendidikanFormOptions(idPendaftar);
   const simpan = useSimpan<Record<string, unknown>>(`/${idPendaftar}/pendidikan`);
   const [jenjang, setJenjang] = useState<number | "">(awal?.id_jenjang_pend ?? "");
   const [wilayah, setWilayah] = useState(awal?.wilayah ? itemWilayah(awal.wilayah) : null);
   const [sekolah, setSekolah] = useState(awal?.sekolah ? itemSekolah(awal.sekolah) : null);
   const [pt, setPt] = useState(awal?.all_pt ? itemPt(awal.all_pt) : null);
   const prodiPtQuery = useQuery({
      queryKey: ["portal", "prodi-pt", pt?.value],
      queryFn: () => prodiPerguruanTinggi(pt?.value ?? ""),
      enabled: Boolean(pt),
      staleTime: 1000 * 60 * 30,
   });
   const prodiPt: ProdiPt[] = pt ? (prodiPtQuery.data ?? []) : [];
   const e = galatField(simpan.error);
   const tinggi = jenjang !== "" && isPerguruanTinggi(jenjang);

   if (opsi.isPending) return <Skeleton className="h-64 w-full rounded-2xl" />;
   if (opsi.isError) return <QueryError onRetry={() => opsi.refetch()} />;

   const { jenjang_pend, jenis_institusi, tingkat_pend } = opsi.data;

   function submit(ev: FormEvent<HTMLFormElement>) {
      ev.preventDefault();
      const f = new FormData(ev.currentTarget);
      simpan.mutate(
         {
            id_jenjang_pend: angka(f, "id_jenjang_pend"),
            id_jenis_institusi: wajib(f, "id_jenis_institusi"),
            id_wilayah: wajib(f, "id_wilayah"),
            nisn: wajib(f, "nisn"),
            tahun_lulus: angka(f, "tahun_lulus"),
            id_sekolah: tinggi ? null : teks(f, "id_sekolah"),
            nama_jurusan: tinggi ? null : teks(f, "nama_jurusan"),
            nilai_un: tinggi ? null : teks(f, "nilai_un"),
            id_all_pt: tinggi ? teks(f, "id_all_pt") : null,
            id_all_prodi: tinggi ? teks(f, "id_all_prodi") : null,
            nim: tinggi ? teks(f, "nim") : null,
            ipk: tinggi ? angka(f, "ipk") : null,
            sks: tinggi ? angka(f, "sks") : null,
         },
         { onSuccess: onTersimpan },
      );
   }

   const tahunIni = new Date().getFullYear();
   const tahunLahir = tanggalLahir ? Number(tanggalLahir.slice(0, 4)) : null;

   return (
      <form onSubmit={submit} className="space-y-3">
         <FieldSet disabled={terkunci || simpan.isPending}>
            <Bagian title="Pendidikan terakhir" description={`Pendidikan yang diterima untuk program ${tingkat_pend.jenjang}.`}>
               <SelectField
                  label="Jenjang pendidikan"
                  name="id_jenjang_pend"
                  value={jenjang}
                  onValueChange={(v) => setJenjang(v === "" ? "" : Number(v))}
                  wajib
                  error={e.id_jenjang_pend}
                  opsi={jenjang_pend.map((o) => ({ value: o.id, label: o.nama }))}
               />
               <SelectField
                  key={jenjang}
                  label="Jenis institusi"
                  name="id_jenis_institusi"
                  defaultValue={awal?.id_jenjang_pend === jenjang ? awal.id_jenis_institusi : ""}
                  wajib
                  disabled={jenjang === ""}
                  error={e.id_jenis_institusi}
                  opsi={jenis_institusi.filter((o) => o.id_jenjang_pend === jenjang).map((o) => ({ value: o.id, label: o.nama }))}
               />

               {tinggi ? (
                  <>
                     <SearchSelect
                        label="Perguruan tinggi asal"
                        name="id_all_pt"
                        cari={cariPt}
                        toItem={itemPt}
                        value={pt}
                        onChange={(item) => setPt(item)}
                        wajib
                        error={e.id_all_pt}
                        className="sm:col-span-2"
                     />
                     <SelectField
                        key={pt?.value ?? "kosong"}
                        label="Program studi asal"
                        name="id_all_prodi"
                        defaultValue={awal?.id_all_pt === pt?.value ? (awal?.id_all_prodi ?? "") : ""}
                        disabled={!pt}
                        wajib
                        error={e.id_all_prodi}
                        opsi={prodiPt.map((o) => ({
                           value: o.id_prodi,
                           label: [o.nama_jenjang_pendidikan, o.nama_program_studi].filter(Boolean).join(" "),
                        }))}
                     />
                     <TextField label="NIM" name="nim" defaultValue={awal?.nim ?? ""} maxLength={50} wajib error={e.nim} />
                     <TextField
                        label="IPK"
                        name="ipk"
                        type="number"
                        step="0.01"
                        min={0}
                        max={4}
                        defaultValue={awal?.ipk ?? ""}
                        wajib
                        error={e.ipk}
                     />
                     <TextField
                        label="Jumlah SKS"
                        name="sks"
                        type="number"
                        min={0}
                        max={1000}
                        defaultValue={awal?.sks ?? ""}
                        wajib
                        error={e.sks}
                     />
                  </>
               ) : (
                  <>
                     <SearchSelect
                        label="Sekolah asal"
                        name="id_sekolah"
                        cari={cariSekolah}
                        toItem={itemSekolah}
                        value={sekolah}
                        onChange={(item) => setSekolah(item)}
                        hint="Cari nama sekolah atau NPSN."
                        wajib
                        error={e.id_sekolah}
                        className="sm:col-span-2"
                     />
                     <TextField
                        label="Jurusan"
                        name="nama_jurusan"
                        defaultValue={awal?.nama_jurusan ?? ""}
                        maxLength={255}
                        hint="Mis. IPA, IPS, Agama."
                        wajib
                        error={e.nama_jurusan}
                     />
                     <TextField label="Nilai UN" name="nilai_un" defaultValue={awal?.nilai_un ?? ""} maxLength={20} wajib error={e.nilai_un} />
                  </>
               )}

               <SearchSelect
                  label="Kecamatan lokasi institusi"
                  name="id_wilayah"
                  cari={cariWilayah}
                  toItem={itemWilayah}
                  value={wilayah}
                  onChange={(item) => setWilayah(item)}
                  wajib
                  error={e.id_wilayah}
                  className="sm:col-span-2"
               />
               <TextField
                  label="NISN"
                  name="nisn"
                  defaultValue={awal?.nisn ?? ""}
                  inputMode="numeric"
                  pattern="\d{10}"
                  maxLength={10}
                  wajib
                  hint={
                     <>
                        {["S2", "S3"].includes(tingkat_pend.jenjang) ? "Isi 0000000000 bila tidak punya." : "10 digit."} Lupa NISN?{" "}
                        <a href="https://nisn.data.kemendikdasmen.go.id/" target="_blank" rel="noopener noreferrer">
                           Cek di situs NISN Kemendikdasmen
                        </a>
                        .
                     </>
                  }
                  error={e.nisn}
               />
               <TextField
                  label="Tahun lulus"
                  name="tahun_lulus"
                  type="number"
                  min={tahunLahir ?? 1950}
                  max={tahunIni}
                  defaultValue={awal?.tahun_lulus ?? ""}
                  wajib
                  error={e.tahun_lulus}
               />
            </Bagian>
         </FieldSet>
         <FormAlert message={simpan.isError ? pesanGalat(simpan.error) : null} />
         {!terkunci && (
            <div className="flex items-center gap-3">
               <Button type="submit" disabled={simpan.isPending}>
                  {simpan.isPending && <Spinner />}
                  Simpan pendidikan
               </Button>
               {simpan.isSuccess && (
                  <span role="status" className="flex items-center gap-1 text-sm text-primary">
                     <CheckCircle2Icon className="size-4" aria-hidden /> Tersimpan
                  </span>
               )}
            </div>
         )}
      </form>
   );
}
