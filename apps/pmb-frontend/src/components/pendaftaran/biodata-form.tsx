import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { cariReferensi } from "@/lib/portal/api";
import { angka, keTanggalInput, labelWilayah, opsiValid, teks, wajib } from "@/lib/portal/form";
import type { Biodata, FormOptions, IyaTidak, Wilayah } from "@/lib/portal/types";
import { Bagian, SelectField, TextField } from "./fields";
import DateField from "./date-field";
import SearchSelect from "./search-select";

const GOLONGAN_DARAH = [
   { id: "A", nama: "A" },
   { id: "B", nama: "B" },
   { id: "AB", nama: "AB" },
   { id: "O", nama: "O" },
   { id: "TIDAK_TAHU", nama: "Tidak tahu" },
];
const JENIS_KELAMIN = [
   { value: "L", label: "Laki-laki" },
   { value: "P", label: "Perempuan" },
];
const YA_TIDAK = [
   { value: "TIDAK", label: "Tidak" },
   { value: "IYA", label: "Ya" },
];

export type BiodataPayload = Record<string, unknown>;

interface BiodataFormProps {
   opsi: FormOptions;
   awal?: Biodata;
   emailAwal?: string;
   errors: Record<string, string>;
   pesan: string | null;
   menyimpan: boolean;
   terkunci?: boolean;
   labelSimpan: string;
   /** Isian tambahan di atas biodata (mis. pilihan jenis program saat mendaftar). */
   kepala?: ReactNode;
   /** Isian yang nilainya sudah pasti (mis. dari data klaim) sehingga tidak dapat diubah. */
   dikunci?: { nama_mahasiswa?: string; tanggal_lahir?: string };
   onSubmit: (payload: BiodataPayload, form: FormData) => void;
}

const cariWilayah = (q: string) => cariReferensi<Wilayah>("cari-wilayah", q);
const itemWilayah = (w: Wilayah) => ({ value: w.id, label: labelWilayah(w) });

export default function BiodataForm({ opsi, awal, emailAwal, errors, pesan, menyimpan, terkunci, labelSimpan, kepala, dikunci, onSubmit }: BiodataFormProps) {
   const [wilayah, setWilayah] = useState(awal?.wilayah ? itemWilayah(awal.wilayah) : null);
   const [kps, setKps] = useState<IyaTidak | "">(awal?.penerima_kps ?? "");
   const [kk, setKk] = useState<IyaTidak>(awal?.kebutuhan_khusus ?? "TIDAK");
   const kkAwal = new Set(awal?.kebutuhan_khusus_pendaftar.map((k) => k.kebutuhan_khusus.id) ?? []);

   function submit(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      onSubmit(
         {
            nama_mahasiswa: wajib(f, "nama_mahasiswa"),
            jenis_kelamin: wajib(f, "jenis_kelamin"),
            tempat_lahir: wajib(f, "tempat_lahir"),
            tanggal_lahir: wajib(f, "tanggal_lahir"),
            id_agama: angka(f, "id_agama"),
            nik: wajib(f, "nik"),
            nisn: wajib(f, "nisn"),
            npwp: teks(f, "npwp"),
            nomor_kk: wajib(f, "nomor_kk"),
            id_negara: wajib(f, "id_negara"),
            jalan: wajib(f, "jalan"),
            dusun: wajib(f, "dusun"),
            rt: teks(f, "rt"),
            rw: teks(f, "rw"),
            kelurahan: teks(f, "kelurahan"),
            kode_pos: angka(f, "kode_pos"),
            id_wilayah: wajib(f, "id_wilayah"),
            id_jenis_tinggal: angka(f, "id_jenis_tinggal"),
            id_alat_transportasi: angka(f, "id_alat_transportasi"),
            telepon: teks(f, "telepon"),
            handphone: teks(f, "handphone"),
            email: wajib(f, "email"),
            penerima_kps: teks(f, "penerima_kps"),
            nomor_kps: kps === "IYA" ? teks(f, "nomor_kps") : null,
            id_suku: angka(f, "id_suku"),
            berat_badan: angka(f, "berat_badan"),
            tinggi_badan: angka(f, "tinggi_badan"),
            golongan_darah: teks(f, "golongan_darah"),
            id_jas_almamater: angka(f, "id_jas_almamater"),
            kebutuhan_khusus: kk,
            id_kebutuhan_khusus: kk === "IYA" ? f.getAll("id_kebutuhan_khusus").map(Number) : [],
         },
         f,
      );
   }

   const e = errors;

   return (
      <form onSubmit={submit} className="space-y-6">
         <FieldSet disabled={terkunci || menyimpan} className="gap-6">
            {kepala}

            <Bagian title="Data diri" description="Isi sesuai KTP/KK dan ijazah.">
               <TextField label="Nama lengkap" name="nama_mahasiswa" defaultValue={dikunci?.nama_mahasiswa ?? awal?.nama_mahasiswa} readOnly={dikunci?.nama_mahasiswa !== undefined} maxLength={100} wajib error={e.nama_mahasiswa} className="sm:col-span-2" autoComplete="name" />
               <SelectField label="Jenis kelamin" name="jenis_kelamin" defaultValue={awal?.jenis_kelamin} wajib error={e.jenis_kelamin} opsi={JENIS_KELAMIN} />
               <SelectField label="Agama" name="id_agama" defaultValue={awal?.id_agama ?? ""} wajib error={e.id_agama} opsi={opsiValid(opsi.agama).map((o) => ({ value: o.id, label: o.nama }))} />
               <TextField label="Tempat lahir" name="tempat_lahir" defaultValue={awal?.tempat_lahir} maxLength={32} wajib error={e.tempat_lahir} />
               <DateField label="Tanggal lahir" name="tanggal_lahir" defaultValue={dikunci?.tanggal_lahir ?? keTanggalInput(awal?.tanggal_lahir)} readOnly={dikunci?.tanggal_lahir !== undefined} wajib error={e.tanggal_lahir} tahunTampil={new Date().getFullYear() - 18} />
               <TextField label="NIK" name="nik" defaultValue={awal?.nik} inputMode="numeric" pattern="\d{16}" maxLength={16} wajib hint="16 digit sesuai KTP/KK." error={e.nik} />
               <TextField label="Nomor KK" name="nomor_kk" defaultValue={awal?.nomor_kk} inputMode="numeric" pattern="\d{16}" maxLength={16} wajib hint="16 digit." error={e.nomor_kk} />
               <TextField label="NISN" name="nisn" defaultValue={awal?.nisn} inputMode="numeric" pattern="\d{10}" maxLength={10} wajib hint="10 digit." error={e.nisn} />
               <TextField label="NPWP" name="npwp" defaultValue={awal?.npwp ?? ""} inputMode="numeric" pattern="\d{15,16}" maxLength={16} hint="Opsional, 15–16 digit." error={e.npwp} />
               <SelectField label="Kewarganegaraan" name="id_negara" defaultValue={awal?.id_negara ?? "ID"} wajib error={e.id_negara} opsi={opsi.negara.map((o) => ({ value: o.id, label: o.nama }))} />
               <SelectField label="Suku" name="id_suku" defaultValue={awal?.id_suku ?? ""} error={e.id_suku} placeholder="Pilih (opsional)" opsi={opsiValid(opsi.suku).map((o) => ({ value: o.id, label: o.nama }))} />
            </Bagian>

            <Bagian title="Alamat">
               <TextField label="Jalan" name="jalan" defaultValue={awal?.jalan} maxLength={100} wajib error={e.jalan} className="sm:col-span-2" autoComplete="street-address" />
               <TextField label="Dusun/Lingkungan" name="dusun" defaultValue={awal?.dusun} maxLength={60} wajib error={e.dusun} />
               <TextField label="Kelurahan/Desa" name="kelurahan" defaultValue={awal?.kelurahan ?? ""} maxLength={60} error={e.kelurahan} />
               <div className="grid grid-cols-2 gap-4">
                  <TextField label="RT" name="rt" defaultValue={awal?.rt ?? ""} inputMode="numeric" pattern="\d{1,2}" maxLength={2} error={e.rt} />
                  <TextField label="RW" name="rw" defaultValue={awal?.rw ?? ""} inputMode="numeric" pattern="\d{1,2}" maxLength={2} error={e.rw} />
               </div>
               <TextField label="Kode pos" name="kode_pos" defaultValue={awal?.kode_pos ?? ""} inputMode="numeric" pattern="\d{5}" maxLength={5} wajib error={e.kode_pos} autoComplete="postal-code" />
               <SearchSelect
                  label="Kecamatan"
                  name="id_wilayah"
                  cari={cariWilayah}
                  toItem={itemWilayah}
                  value={wilayah}
                  onChange={(item) => setWilayah(item)}
                  wajib
                  error={e.id_wilayah}
                  className="sm:col-span-2"
               />
               <SelectField label="Jenis tinggal" name="id_jenis_tinggal" defaultValue={awal?.id_jenis_tinggal ?? ""} wajib error={e.id_jenis_tinggal} opsi={opsiValid(opsi.jenis_tinggal).map((o) => ({ value: o.id, label: o.nama }))} />
               <SelectField label="Alat transportasi" name="id_alat_transportasi" defaultValue={awal?.id_alat_transportasi ?? ""} wajib error={e.id_alat_transportasi} opsi={opsiValid(opsi.alat_transportasi).map((o) => ({ value: o.id, label: o.nama }))} />
            </Bagian>

            <Bagian title="Kontak">
               <TextField label="Email" name="email" type="email" defaultValue={awal?.email ?? emailAwal} maxLength={60} wajib error={e.email} autoComplete="email" />
               <TextField label="Nomor HP/WhatsApp" name="handphone" type="tel" defaultValue={awal?.handphone ?? ""} maxLength={20} error={e.handphone} autoComplete="tel" />
               <TextField label="Telepon rumah" name="telepon" type="tel" defaultValue={awal?.telepon ?? ""} maxLength={20} error={e.telepon} />
            </Bagian>

            <Bagian title="Data lainnya">
               <SelectField label="Penerima KPS" name="penerima_kps" value={kps} onValueChange={(v) => setKps(v as IyaTidak | "")} error={e.penerima_kps} placeholder="Pilih (opsional)" opsi={YA_TIDAK} />
               {kps === "IYA" && <TextField label="Nomor KPS" name="nomor_kps" defaultValue={awal?.nomor_kps ?? ""} maxLength={80} wajib error={e.nomor_kps} />}
               <TextField label="Berat badan (kg)" name="berat_badan" type="number" step="0.1" min={0} max={999} defaultValue={awal?.berat_badan ?? ""} error={e.berat_badan} />
               <TextField label="Tinggi badan (cm)" name="tinggi_badan" type="number" step="0.1" min={0} max={999} defaultValue={awal?.tinggi_badan ?? ""} error={e.tinggi_badan} />
               <SelectField label="Golongan darah" name="golongan_darah" defaultValue={awal?.golongan_darah ?? ""} error={e.golongan_darah} placeholder="Pilih (opsional)" opsi={GOLONGAN_DARAH.map((o) => ({ value: o.id, label: o.nama }))} />
               <SelectField label="Ukuran jas almamater" name="id_jas_almamater" defaultValue={awal?.id_jas_almamater ?? ""} wajib error={e.id_jas_almamater} opsi={opsi.jas_almamater.map((o) => ({ value: o.id, label: o.nama || o.kode }))} />
               <SelectField label="Berkebutuhan khusus" name="kebutuhan_khusus" value={kk} onValueChange={(v) => setKk(v as IyaTidak)} wajib error={e.kebutuhan_khusus} opsi={YA_TIDAK} />
               {kk === "IYA" && (
                  <FieldSet className="gap-3 sm:col-span-2" data-invalid={e.id_kebutuhan_khusus ? true : undefined}>
                     <FieldLegend variant="label">Jenis kebutuhan khusus</FieldLegend>
                     <div className="grid gap-3 sm:grid-cols-2">
                        {opsiValid(opsi.kebutuhan_khusus).map((o) => (
                           <Field key={o.id} orientation="horizontal">
                              <Checkbox id={`kk-${o.id}`} name="id_kebutuhan_khusus" value={String(o.id)} defaultChecked={kkAwal.has(o.id)} />
                              <FieldLabel htmlFor={`kk-${o.id}`} className="font-normal">
                                 {o.nama}
                              </FieldLabel>
                           </Field>
                        ))}
                     </div>
                     <FieldError>{e.id_kebutuhan_khusus}</FieldError>
                  </FieldSet>
               )}
            </Bagian>
         </FieldSet>

         <FormAlert message={pesan} />
         {!terkunci && (
            <Button type="submit" disabled={menyimpan}>
               {menyimpan && <Spinner />}
               {labelSimpan}
            </Button>
         )}
      </form>
   );
}
