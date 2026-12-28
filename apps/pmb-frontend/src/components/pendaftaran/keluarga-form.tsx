import type { FormEvent } from "react";
import { CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { galatField, pesanGalat, useSimpan } from "@/lib/portal/api";
import { angka, keTanggalInput, opsiValid, teks, wajib } from "@/lib/portal/form";
import type { FormOptions, OrangTua } from "@/lib/portal/types";
import DateField from "./date-field";
import { Bagian, SelectField, TextField } from "./fields";

type Jenis = "ayah" | "ibu" | "wali";

const JUDUL: Record<Jenis, { title: string; description: string }> = {
   ayah: { title: "Ayah kandung", description: "Wajib diisi. Isi tanggal lahir perkiraan bila tidak diketahui pasti." },
   ibu: { title: "Ibu kandung", description: "Wajib diisi, termasuk pekerjaan dan penghasilan." },
   wali: { title: "Wali", description: "Opsional. Isi bila Anda tinggal bersama wali; kosongkan semua isian untuk menghapus data wali." },
};

/** Isian satu anggota keluarga; nama field diberi awalan jenis (mis. `ayah.nama`). */
function BagianOrangTua({ jenis, awal, opsi, e, namaAwal }: { jenis: Jenis; awal: OrangTua | null; opsi: FormOptions; e: Record<string, string>; namaAwal?: string }) {
   const wali = jenis === "wali";
   const n = (kolom: string) => `${jenis}.${kolom}`;
   const g = (kolom: string) => e[`${jenis}/${kolom}`];

   return (
      <Bagian title={JUDUL[jenis].title} description={JUDUL[jenis].description}>
         <TextField label="Nama" name={n("nama")} defaultValue={awal?.nama ?? namaAwal} maxLength={100} wajib={!wali} error={g("nama")} />
         {!wali && <TextField label="NIK" name={n("nik")} defaultValue={awal?.nik ?? ""} inputMode="numeric" pattern="\d{16}" maxLength={16} hint="Opsional, 16 digit." error={g("nik")} />}
         <DateField label="Tanggal lahir" name={n("tanggal_lahir")} defaultValue={keTanggalInput(awal?.tanggal_lahir)} wajib={!wali} error={g("tanggal_lahir")} tahunAwal={1900} tahunTampil={new Date().getFullYear() - 45} />
         <SelectField label="Pendidikan terakhir" name={n("id_pendidikan")} defaultValue={awal?.id_pendidikan ?? ""} wajib={!wali} error={g("id_pendidikan")} opsi={opsiValid(opsi.jenjang_pend).map((o) => ({ value: o.id, label: o.nama }))} />
         <SelectField label="Pekerjaan" name={n("id_pekerjaan")} defaultValue={awal?.id_pekerjaan ?? ""} wajib={!wali} error={g("id_pekerjaan")} opsi={opsiValid(opsi.pekerjaan).map((o) => ({ value: o.id, label: o.nama }))} />
         <SelectField label="Penghasilan per bulan" name={n("id_penghasilan")} defaultValue={awal?.id_penghasilan ?? ""} wajib={!wali} error={g("id_penghasilan")} opsi={opsiValid(opsi.penghasilan).map((o) => ({ value: o.id, label: o.nama }))} />
      </Bagian>
   );
}

const ambil = (f: FormData, jenis: Jenis) => ({
   nama: wajib(f, `${jenis}.nama`),
   tanggal_lahir: teks(f, `${jenis}.tanggal_lahir`),
   id_pendidikan: angka(f, `${jenis}.id_pendidikan`),
   id_pekerjaan: angka(f, `${jenis}.id_pekerjaan`),
   id_penghasilan: angka(f, `${jenis}.id_penghasilan`),
});

export default function KeluargaForm({ idPendaftar, keluarga, opsi, terkunci, prefillIbu, onTersimpan }: { idPendaftar: string; keluarga: Record<Jenis, OrangTua | null>; opsi: FormOptions; terkunci: boolean; prefillIbu?: { nama: string } | null; onTersimpan?: () => void }) {
   const simpan = useSimpan<Record<string, unknown>>(`/${idPendaftar}/keluarga`);
   const e = galatField(simpan.error);

   function submit(ev: FormEvent<HTMLFormElement>) {
      ev.preventDefault();
      const f = new FormData(ev.currentTarget);
      // Kebutuhan khusus orang tua diisi admin; nilai lama dikirim ulang agar tidak tertimpa.
      const orangTua = (jenis: "ayah" | "ibu") => ({ ...ambil(f, jenis), nik: teks(f, `${jenis}.nik`), id_kebutuhan_khusus: keluarga[jenis]?.id_kebutuhan_khusus ?? null });
      const wali = ambil(f, "wali");
      // Wali opsional: bila semua isiannya kosong, data wali dihapus.
      const waliKosong = Object.values(wali).every((v) => v === "" || v === null);
      simpan.mutate({ ayah: orangTua("ayah"), ibu: orangTua("ibu"), wali: waliKosong ? null : wali }, { onSuccess: onTersimpan });
   }

   return (
      <form onSubmit={submit} className="space-y-6">
         <FieldSet disabled={terkunci || simpan.isPending} className="gap-6">
            {(["ayah", "ibu", "wali"] as const).map((jenis) => (
               <BagianOrangTua key={jenis} jenis={jenis} awal={keluarga[jenis]} opsi={opsi} e={e} namaAwal={jenis === "ibu" ? prefillIbu?.nama : undefined} />
            ))}
         </FieldSet>
         <FormAlert message={simpan.isError ? pesanGalat(simpan.error) : null} />
         {!terkunci && (
            <div className="flex items-center gap-3">
               <Button type="submit" disabled={simpan.isPending}>
                  {simpan.isPending && <Spinner />}
                  Simpan data keluarga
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
