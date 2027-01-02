import { DaftarPertemuan } from "@/components/daftar-pertemuan";
import { DaftarRincian } from "@/components/daftar-rincian";
import { DetailSection } from "@/components/detail-section";
import { HalamanDetail } from "@/components/halaman-detail";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Matakuliah, Pengajar, Pertemuan } from "@/lib/jadwal";
import { formatTanggal } from "@/lib/tanggal";
import { BookOpen, CalendarDays, User, Users } from "lucide-react";

const STATUS_KRS = {
   DRAFT: { label: "Draf", variant: "secondary" },
   PENGAJUAN: { label: "Pengajuan", variant: "outline" },
   DISETUJUI: { label: "Disetujui", variant: "default" },
} as const;

interface Peserta {
   id: string;
   nim: string;
   nama: string | null;
   program_studi: string;
   angkatan: number;
   status_krs: keyof typeof STATUS_KRS | null;
}

interface Kelas {
   nama: string;
   kapasitas: number;
   jumlah_pertemuan: number;
   tanggal_mulai: string | null;
   tanggal_selesai: string | null;
   periode: string;
   matakuliah: Matakuliah;
   program_studi: string;
   semester: number;
   tahun_kurikulum: number;
   sistem_kuliah: string;
   mode_kelas: string | null;
   dosen: Array<Pengajar & { id: string; nip_dosen_pengajar: string | null }>;
   peserta: Peserta[];
   pertemuan: Pertemuan[];
}

function DaftarPeserta({ peserta }: { peserta: Peserta[] }) {
   return (
      <Table>
         <TableHeader>
            <TableRow>
               <TableHead className="w-12 text-center">No</TableHead>
               <TableHead>NIM</TableHead>
               <TableHead>Nama</TableHead>
               <TableHead>Program studi</TableHead>
               <TableHead className="text-center">Angkatan</TableHead>
               <TableHead className="text-center">Status KRS</TableHead>
            </TableRow>
         </TableHeader>
         <TableBody>
            {peserta.map((item, index) => (
               <TableRow key={item.id}>
                  <TableCell className="text-center">{index + 1}</TableCell>
                  <TableCell>{item.nim}</TableCell>
                  <TableCell>{item.nama ?? "-"}</TableCell>
                  <TableCell>{item.program_studi}</TableCell>
                  <TableCell className="text-center">{item.angkatan}</TableCell>
                  <TableCell className="text-center">
                     {item.status_krs && <Badge variant={STATUS_KRS[item.status_krs].variant}>{STATUS_KRS[item.status_krs].label}</Badge>}
                  </TableCell>
               </TableRow>
            ))}
         </TableBody>
      </Table>
   );
}

export default function Index() {
   return (
      <HalamanDetail<Kelas> endpoint="/perkuliahan/kelas-kuliah" name="perkuliahan_kelas_kuliah_detail" title="Kelas Kuliah">
         {(kelas) => (
            <>
               <DetailSection
                  icon={BookOpen}
                  title={`${kelas.matakuliah.nama} · Kelas ${kelas.nama}`}
                  description={`${kelas.matakuliah.kode} · ${kelas.matakuliah.sks} SKS · ${kelas.periode}`}
               >
                  <DaftarRincian
                     rincian={[
                        ["Program studi", kelas.program_studi],
                        ["Semester", kelas.semester],
                        ["Tahun kurikulum", kelas.tahun_kurikulum],
                        ["Sistem kuliah", kelas.sistem_kuliah],
                        ["Mode kelas", kelas.mode_kelas],
                        ["Kapasitas", kelas.kapasitas],
                        ["Jumlah pertemuan", kelas.jumlah_pertemuan],
                        ["Tanggal mulai", kelas.tanggal_mulai && formatTanggal(kelas.tanggal_mulai)],
                        ["Tanggal selesai", kelas.tanggal_selesai && formatTanggal(kelas.tanggal_selesai)],
                     ]}
                  />
               </DetailSection>
               <DetailSection icon={User} title="Dosen Pengajar" description={`${kelas.dosen.length} dosen.`}>
                  <ul className="divide-y">
                     {kelas.dosen.map((item) => (
                        <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                           <div>
                              <div className="font-medium">{item.nama_dosen_pengajar ?? "-"}</div>
                              <div className="text-sm text-muted-foreground">{item.nip_dosen_pengajar ?? "-"}</div>
                           </div>
                           <Badge variant="outline">{item.status === "PENGGANTI" ? "Pengganti" : "Utama"}</Badge>
                        </li>
                     ))}
                  </ul>
               </DetailSection>
               <DetailSection
                  icon={Users}
                  title="Peserta Kelas"
                  description={
                     kelas.peserta.length > 0 ? `${kelas.peserta.length} mahasiswa.` : "Belum ada mahasiswa yang mengambil kelas ini."
                  }
               >
                  {kelas.peserta.length > 0 && <DaftarPeserta peserta={kelas.peserta} />}
               </DetailSection>
               <DetailSection
                  icon={CalendarDays}
                  title="Pertemuan"
                  description={
                     kelas.pertemuan.length > 0 ? `${kelas.pertemuan.length} pertemuan.` : "Belum ada pertemuan yang dijadwalkan."
                  }
               >
                  {kelas.pertemuan.length > 0 && <DaftarPertemuan pertemuan={kelas.pertemuan} />}
               </DetailSection>
            </>
         )}
      </HalamanDetail>
   );
}
