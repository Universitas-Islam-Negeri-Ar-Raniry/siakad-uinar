import type { ColumnDef } from "@tanstack/react-table";
import { AksiDetail } from "@/components/aksi-detail";
import { DataPerPeriode } from "@/components/data-per-periode";
import { DataTable } from "@/components/data-table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { formatJam, formatPengajar, formatRuang, type Matakuliah, type Pengajar, type Waktu } from "@/lib/jadwal";

const ENDPOINT = "/perkuliahan/kelas-kuliah";

interface Kelas {
   id: string;
   nama: string;
   kapasitas: number;
   peserta: number;
   semester: number;
   status_matakuliah: "WAJIB" | "PILIHAN";
   mode_kelas: string | null;
   mbkm: boolean;
   tahun_kurikulum: number;
   matakuliah: Matakuliah;
   program_studi: string;
   dosen: Pengajar[];
   jadwal: Waktu | null;
   nilai_dikunci: boolean;
}

function MataKuliah({ kelas: { matakuliah, ...kelas } }: { kelas: Kelas }) {
   return (
      <>
         {matakuliah.kode} - {matakuliah.nama} <span className="whitespace-nowrap">({matakuliah.sks} SKS)</span>
         <div className="mt-1.5 flex flex-wrap gap-1">
            <StatusBadge status={kelas.status_matakuliah} />
            <Badge variant="outline">Semester {kelas.semester}</Badge>
            {kelas.mode_kelas && <Badge variant="outline">{kelas.mode_kelas}</Badge>}
            {kelas.mbkm && <Badge variant="outline">MBKM</Badge>}
         </div>
      </>
   );
}

function Jadwal({ jadwal }: { jadwal: Waktu | null }) {
   if (!jadwal) return "Belum dijadwalkan";

   return (
      <>
         {jadwal.nama_hari}, {formatJam(jadwal.jam_mulai, jadwal.jam_selesai)}
         <div className="text-muted-foreground">{formatRuang(jadwal.ruang)}</div>
      </>
   );
}

const columns: ColumnDef<Kelas>[] = [
   {
      id: "aksi",
      header: "aksi",
      cell: ({ row: { original } }) => (
         <AksiDetail to={`${ENDPOINT}/detail/${original.id}`} nama={`${original.matakuliah.nama} kelas ${original.nama}`} />
      ),
      meta: { className: "text-center" },
   },
   { accessorKey: "tahun_kurikulum", header: "kur.", meta: { className: "text-center", tooltip: "Tahun kurikulum" } },
   {
      id: "matakuliah",
      header: "mata kuliah",
      cell: ({ row }) => <MataKuliah kelas={row.original} />,
      meta: { className: "min-w-64" },
   },
   { accessorKey: "program_studi", header: "prodi pengampu", meta: { className: "min-w-36" } },
   { accessorKey: "nama", header: "nama kelas", meta: { className: "text-center" } },
   { id: "pengajar", header: "pengajar", cell: ({ row }) => formatPengajar(row.original.dosen), meta: { className: "min-w-40" } },
   {
      id: "jadwal",
      header: "jadwal mingguan",
      cell: ({ row }) => <Jadwal jadwal={row.original.jadwal} />,
      meta: { className: "min-w-48" },
   },
   { accessorKey: "kapasitas", header: "kap.", meta: { className: "text-center", tooltip: "Kapasitas kelas" } },
   { accessorKey: "peserta", header: "pst.", meta: { className: "text-center", tooltip: "Jumlah peserta" } },
   {
      id: "nilai_dikunci",
      header: "nilai dikunci",
      cell: ({ row }) => <StatusBadge status={row.original.nilai_dikunci} />,
      meta: { className: "text-center" },
   },
];

export default function Index() {
   return (
      <DataPerPeriode<Kelas>
         endpoint={ENDPOINT}
         name="perkuliahan_kelas_kuliah"
         title="Kelas Kuliah"
         description="Kelas yang Anda ajar pada periode terpilih, beserta jadwal, jumlah peserta, dan status penguncian nilai."
         kosong={{
            title: "Belum ada kelas kuliah",
            description: "Kelas akan muncul setelah Anda ditetapkan sebagai pengajar.",
         }}
         boneClass="border-4 border-card"
      >
         {(kelas) => (
            <DataTable
               columns={columns}
               data={kelas}
               total={kelas.length}
               // Semua kelas satu periode dikirim sekaligus.
               usePagination={false}
               className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:text-foreground"
            />
         )}
      </DataPerPeriode>
   );
}
