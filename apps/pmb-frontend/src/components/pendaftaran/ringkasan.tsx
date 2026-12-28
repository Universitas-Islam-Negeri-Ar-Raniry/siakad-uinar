import type { ReactNode } from "react";
import { CheckCircle2Icon, CircleIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import QueryError from "@/components/query-error";
import { formatTanggal } from "@/lib/domain/format";
import { useBerkas } from "@/lib/portal/api";
import { keTanggalInput, labelWilayah } from "@/lib/portal/form";
import type { DetailPendaftaran, OrangTua } from "@/lib/portal/types";

const KOSONG = "—";
const tanggal = (v: string | null | undefined) => (v ? formatTanggal(keTanggalInput(v)) : null);
const iyaTidak = (v: string | null | undefined) => (v === "IYA" ? "Ya" : v === "TIDAK" ? "Tidak" : null);
const GOLONGAN_DARAH: Record<string, string> = { TIDAK_TAHU: "Tidak tahu" };

type Baris = [label: string, nilai: ReactNode];

function Kelompok({ judul, baris, children }: { judul: string; baris?: Baris[]; children?: ReactNode }) {
   return (
      <section className="rounded-2xl border p-4 sm:p-5">
         <h3 className="mb-3 font-semibold">{judul}</h3>
         {baris && (
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
               {baris.map(([label, nilai]) => (
                  <div key={label} className="min-w-0">
                     <dt className="text-muted-foreground">{label}</dt>
                     <dd className="break-words font-medium">{nilai === null || nilai === undefined || nilai === "" ? KOSONG : nilai}</dd>
                  </div>
               ))}
            </dl>
         )}
         {children}
      </section>
   );
}

const barisOrangTua = (o: OrangTua, wali: boolean): Baris[] => [
   ["Nama", o.nama],
   ...(wali ? [] : ([["NIK", o.nik]] as Baris[])),
   ["Tanggal lahir", tanggal(o.tanggal_lahir)],
   ["Pendidikan terakhir", o.jenjang_pend?.nama],
   ["Pekerjaan", o.pekerjaan?.nama],
   ["Penghasilan per bulan", o.penghasilan?.nama],
   ...(wali ? [] : ([["Kebutuhan khusus", o.kebutuhan_khusus?.nama ?? "Tidak ada"]] as Baris[])),
];

function DaftarBerkas({ idPendaftar }: { idPendaftar: string }) {
   const query = useBerkas(idPendaftar);
   if (query.isPending) return <Skeleton className="h-24 w-full rounded-xl" />;
   if (query.isError) return <QueryError onRetry={() => query.refetch()} />;
   if (query.data.length === 0) return <p className="text-sm text-muted-foreground">Tidak ada berkas administrasi untuk periode ini.</p>;

   return (
      <ul className="space-y-2 text-sm">
         {query.data.map((s) => (
            <li key={s.id} className="flex items-start gap-2">
               {s.berkas ? (
                  <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
               ) : (
                  <CircleIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
               )}
               <span className="min-w-0">
                  <span className="font-medium">{s.syarat_seleksi.nama}</span>
                  {s.wajib === "IYA" ? "" : " (opsional)"}
                  <span className="block break-words text-muted-foreground">
                     {s.berkas ? (s.berkas.nama_berkas ?? s.berkas.link ?? "Terkirim") : "Belum diunggah"}
                  </span>
               </span>
            </li>
         ))}
      </ul>
   );
}

/** Ringkasan seluruh isian pendaftaran, untuk diperiksa sebelum finalisasi. */
export default function Ringkasan({ idPendaftar, data }: { idPendaftar: string; data: DetailPendaftaran }) {
   const p = data.pendaftar;
   const { ayah, ibu, wali } = data.keluarga;
   const pd = data.pendidikan;
   const pt = Boolean(pd?.id_all_pt);
   const alamat = [p.jalan, p.dusun, p.rt || p.rw ? `RT ${p.rt ?? "-"}/RW ${p.rw ?? "-"}` : null, p.kelurahan, labelWilayah(p.wilayah), p.kode_pos]
      .filter(Boolean)
      .join(", ");
   const kebutuhanKhusus = p.kebutuhan_khusus === "IYA" ? p.kebutuhan_khusus_pendaftar.map((k) => k.kebutuhan_khusus.nama).join(", ") : "Tidak ada";

   return (
      <div className="space-y-4">
         <Kelompok
            judul="Biodata"
            baris={[
               ["Nama lengkap", p.nama_mahasiswa],
               ["Jenis kelamin", p.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"],
               ["Tempat, tanggal lahir", [p.tempat_lahir, tanggal(p.tanggal_lahir)].filter(Boolean).join(", ")],
               ["Agama", p.agama?.nama],
               ["NIK", p.nik],
               ["NISN", p.nisn],
               ["Nomor KK", p.nomor_kk],
               ["NPWP", p.npwp],
               ["Kewarganegaraan", p.negara?.nama],
               ["Suku", p.suku?.nama],
               ["Alamat", alamat],
               ["Jenis tinggal", p.jenis_tinggal?.nama],
               ["Alat transportasi", p.alat_transportasi?.nama],
               ["Telepon", p.telepon],
               ["Handphone", p.handphone],
               ["Email", p.email],
               ["Penerima KPS", iyaTidak(p.penerima_kps)],
               ...(p.penerima_kps === "IYA" ? ([["Nomor KPS", p.nomor_kps]] as Baris[]) : []),
               ["Berat / tinggi badan", p.berat_badan || p.tinggi_badan ? `${p.berat_badan ?? "-"} kg / ${p.tinggi_badan ?? "-"} cm` : null],
               ["Golongan darah", p.golongan_darah ? (GOLONGAN_DARAH[p.golongan_darah] ?? p.golongan_darah) : null],
               ["Ukuran jas almamater", p.jas_almamater ? `${p.jas_almamater.kode} – ${p.jas_almamater.nama}` : null],
               ["Kebutuhan khusus", kebutuhanKhusus],
            ]}
         />

         <Kelompok judul="Berkas administrasi">
            <DaftarBerkas idPendaftar={idPendaftar} />
         </Kelompok>

         <Kelompok judul="Data ayah" baris={ayah ? barisOrangTua(ayah, false) : undefined}>
            {!ayah && <p className="text-sm text-muted-foreground">Belum diisi.</p>}
         </Kelompok>
         <Kelompok judul="Data ibu" baris={ibu ? barisOrangTua(ibu, false) : undefined}>
            {!ibu && <p className="text-sm text-muted-foreground">Belum diisi.</p>}
         </Kelompok>
         {wali && <Kelompok judul="Data wali" baris={barisOrangTua(wali, true)} />}

         <Kelompok
            judul="Pendidikan terakhir"
            baris={
               pd
                  ? [
                       ["Jenjang", pd.jenjang_pend?.nama],
                       ["Jenis institusi", pd.jenis_institusi?.nama],
                       ["Lokasi institusi", labelWilayah(pd.wilayah)],
                       ["NISN", pd.nisn],
                       ["Tahun lulus", pd.tahun_lulus],
                       ...((pt
                          ? [
                               ["Perguruan tinggi asal", pd.all_pt ? [pd.all_pt.kode, pd.all_pt.nama].filter(Boolean).join(" – ") : null],
                               [
                                  "Program studi asal",
                                  pd.all_prodi ? [pd.all_prodi.nama_jenjang_pendidikan, pd.all_prodi.nama_program_studi].filter(Boolean).join(" ") : null,
                               ],
                               ["NIM", pd.nim],
                               ["IPK", pd.ipk],
                               ["SKS", pd.sks],
                            ]
                          : [
                               ["Sekolah asal", pd.sekolah ? [pd.sekolah.npsn, pd.sekolah.nama].filter(Boolean).join(" – ") : null],
                               ["Jurusan", pd.nama_jurusan],
                               ["Nilai UN", pd.nilai_un],
                            ]) as Baris[]),
                    ]
                  : undefined
            }
         >
            {!pd && <p className="text-sm text-muted-foreground">Belum diisi.</p>}
         </Kelompok>

         <Kelompok judul="Pilihan program studi">
            {data.pilihan.length === 0 ? (
               <p className="text-sm text-muted-foreground">Belum ada pilihan.</p>
            ) : (
               <ol className="space-y-1 text-sm">
                  {data.pilihan.map((x) => (
                     <li key={x.id}>
                        <span className="text-muted-foreground">Pilihan {x.pilihan_ke}:</span>{" "}
                        <span className="font-medium">
                           {x.program_studi.tingkat_pend.jenjang} {x.program_studi.nama}
                        </span>
                     </li>
                  ))}
               </ol>
            )}
         </Kelompok>
      </div>
   );
}
