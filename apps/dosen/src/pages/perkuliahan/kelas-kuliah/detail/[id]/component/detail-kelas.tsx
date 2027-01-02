import type { ColumnDef } from "@tanstack/react-table";
import { Building2, CalendarSync, GraduationCap, Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { DataTable } from "@/components/data-table";
import { Kosong } from "@/components/kosong";
import { StatusBadge } from "@/components/status-badge";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatRuang } from "@/lib/jadwal";
import { formatTanggal } from "@/lib/tanggal";
import type { Kelas } from "../types";

type Props = { kelas: Kelas };
type BarisJadwal = NonNullable<Kelas["jadwal"]> & { metode: string | null };

const kolomJadwal: ColumnDef<BarisJadwal>[] = [
   { id: "no", header: "no.", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "nama_hari", header: "hari" },
   { id: "jam_mulai", header: "jam mulai", cell: ({ row }) => row.original.jam_mulai ?? "-", meta: { className: "text-center" } },
   { id: "jam_selesai", header: "jam selesai", cell: ({ row }) => row.original.jam_selesai ?? "-", meta: { className: "text-center" } },
   { accessorKey: "jenis_pertemuan", header: "jenis pertemuan" },
   { id: "metode", header: "metode pembelajaran", cell: ({ row }) => row.original.metode ?? "-" },
   { id: "ruang", header: "ruang", cell: ({ row }) => formatRuang(row.original.ruang), meta: { className: "min-w-40" } },
];

function Seksi({ judul, children }: { judul: string; children: ReactNode }) {
   return (
      // Tanpa min-w-0, fieldset melebar mengikuti tabel sehingga isinya terpotong di HP.
      <FieldSet className="min-w-0 gap-3">
         <FieldLegend className="w-full border-b pb-2">{judul}</FieldLegend>
         {children}
      </FieldSet>
   );
}

function JadwalDanPengajar({ kelas }: Props) {
   const { jadwal } = kelas;

   return (
      <div className="space-y-6">
         <Seksi judul="Dosen Pengajar">
            <div className="row">
               <DetailList>
                  <DetailItem label="Metode Pengajaran" value={kelas.metode_pengajaran.filter(Boolean).join(", ")} />
                  <DetailItem
                     label="Dosen Pengajar"
                     value={kelas.dosen.map((item) => (
                        <div key={item.id}>{[item.nip_dosen_pengajar, item.nama_dosen_pengajar].filter(Boolean).join(" - ")}</div>
                     ))}
                  />
               </DetailList>
            </div>
         </Seksi>
         <Seksi judul="Jadwal Mingguan">
            {jadwal ? (
               <>
                  <div className="row">
                     <DetailList>
                        <DetailItem
                           label="Frekuensi Jadwal"
                           value={
                              <span className="flex items-center gap-1.5">
                                 <CalendarSync className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                                 Mingguan ({jadwal.jumlah_pertemuan} pertemuan)
                              </span>
                           }
                        />
                     </DetailList>
                  </div>
                  <DataTable columns={kolomJadwal} data={[{ ...jadwal, metode: kelas.mode_kelas }]} showTotal={false} />
               </>
            ) : (
               <Kosong title="Belum ada jadwal mingguan" description="Pertemuan kelas ini belum dijadwalkan." />
            )}
         </Seksi>
      </div>
   );
}

function SebaranProgramStudi({ kelas: { sebaran_program_studi: sebaran } }: Props) {
   if (sebaran.length === 0) {
      return <Kosong title="Belum ada sebaran program studi" description="Kelas ini belum dibagikan ke program studi mana pun." />;
   }

   return (
      <div>
         <div className="flex items-center gap-2 font-medium">
            <Landmark className="size-4 shrink-0" aria-hidden="true" /> UIN Ar-Raniry Banda Aceh
         </div>
         <ul className="mt-2 divide-y border-y pl-6">
            {sebaran.map(({ fakultas, program_studi }) => (
               <li key={fakultas} className="py-3">
                  <div className="flex items-center gap-2 font-medium">
                     <Building2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> {fakultas}
                  </div>
                  <ul className="mt-2 grid gap-x-6 gap-y-1.5 pl-6 sm:grid-cols-2">
                     {program_studi.map((nama) => (
                        <li key={nama} className="flex items-center gap-2 text-sm">
                           <GraduationCap className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> {nama}
                        </li>
                     ))}
                  </ul>
               </li>
            ))}
         </ul>
      </div>
   );
}

export function DetailKelas({ kelas }: Props) {
   const { matakuliah } = kelas;

   return (
      <div className="space-y-6">
         <Seksi judul="Periode dan Mata Kuliah">
            <div className="row gap-y-1">
               <DetailList col="6">
                  <DetailItem label="Periode Akademik" value={kelas.periode} />
                  <DetailItem label="Program Studi" value={kelas.program_studi} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={kelas.tahun_kurikulum} />
                  <DetailItem
                     label="Mata Kuliah"
                     value={`${matakuliah.kode} - ${matakuliah.nama} (${matakuliah.sks} SKS, Semester ${kelas.semester})`}
                  />
               </DetailList>
            </div>
         </Seksi>
         <Seksi judul="Informasi Kelas">
            <div className="row gap-y-1">
               <DetailList col="6">
                  <DetailItem label="Nama Kelas" value={kelas.nama} />
                  <DetailItem label="Sistem Kuliah" value={kelas.sistem_kuliah} />
                  {/* Kelas mahasiswa belum disimpan di SIAKAD, jadi selalu kosong. */}
                  <DetailItem label="Kelas Mahasiswa" />
                  <DetailItem label="Kapasitas" value={kelas.kapasitas} />
                  <DetailItem label="Jenis Kelas" value={kelas.lingkup_kelas} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tanggal Mulai" value={kelas.tanggal_mulai && formatTanggal(kelas.tanggal_mulai)} />
                  <DetailItem label="Tanggal Selesai" value={kelas.tanggal_selesai && formatTanggal(kelas.tanggal_selesai)} />
                  <DetailItem label="Jumlah Pertemuan" value={kelas.jumlah_pertemuan} />
                  <DetailItem label="Kampus Berdampak?" value={<StatusBadge status={kelas.mbkm} />} />
               </DetailList>
            </div>
         </Seksi>
         <Tabs defaultValue="jadwal">
            <TabsList aria-label="Jadwal dan sebaran kelas" className="[&_button]:px-1.5">
               <TabsTrigger value="jadwal">Jadwal dan Dosen Pengajar</TabsTrigger>
               <TabsTrigger value="sebaran-prodi">Sebaran Program Studi</TabsTrigger>
               <TabsTrigger value="sebaran-sistem">Sebaran Sistem Kuliah</TabsTrigger>
               <TabsTrigger value="sebaran-kelas">Sebaran Kelas Mahasiswa</TabsTrigger>
            </TabsList>
            <TabsContent value="jadwal" className="pt-3">
               <JadwalDanPengajar kelas={kelas} />
            </TabsContent>
            <TabsContent value="sebaran-prodi" className="pt-3">
               <SebaranProgramStudi kelas={kelas} />
            </TabsContent>
            <TabsContent value="sebaran-sistem" className="pt-3">
               {/* SIAKAD hanya menyimpan satu sistem kuliah per kelas. */}
               <div className="row">
                  <DetailList>
                     <DetailItem label="Sistem Kuliah" value={kelas.sistem_kuliah} />
                  </DetailList>
               </div>
            </TabsContent>
            <TabsContent value="sebaran-kelas" className="pt-3">
               <Kosong title="Sebaran kelas mahasiswa belum tersedia" description="Data kelas mahasiswa belum ada di SIAKAD." />
            </TabsContent>
         </Tabs>
      </div>
   );
}
