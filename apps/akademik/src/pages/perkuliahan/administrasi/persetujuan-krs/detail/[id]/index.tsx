import CardDetail from "@/components/card-detail";
import { DataTable } from "@/components/data-table";
import { StatusKrsBadge } from "@/components/status-krs-badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { getNamaHari, joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import SetujuiKrs from "../../component/setujui-krs";
import { endpoint, type DetailKrs, type KelasKrs } from "../../utils";
import KembalikanKrs from "./component/kembalikan-krs";

const columns = defineColumns<KelasKrs>()([
   { header: "kode mk", accessorKey: "kode" },
   { header: "nama mk", accessorKey: "nama_matakuliah" },
   { header: "sks", accessorKey: "sks", meta: { className: "text-center" } },
   { header: "semester", accessorKey: "semester", meta: { className: "text-center" } },
   { header: "kelas", accessorKey: "nama_kelas", meta: { className: "text-center" } },
   {
      header: "jadwal",
      cell: ({ row }) => {
         const { jadwal } = row.original;

         return jadwal ? joinNullable(getNamaHari(jadwal.tanggal), `${jadwal.jam_mulai}–${jadwal.jam_selesai}`, jadwal.ruang) : "Belum terjadwal";
      },
   },
]);

/** Penjelasan tindakan yang tersedia, atau mengapa tidak ada. */
const getKeterangan = (krs: DetailKrs): string => {
   if (!krs.periode_aktif) return "KRS ini bukan untuk periode yang sedang aktif, jadi tidak bisa diubah.";
   if (krs.status === "PENGAJUAN") return krs.alasan ?? "Periksa kelas di bawah, lalu setujui atau kembalikan dengan catatan.";
   if (krs.status !== "DISETUJUI") return "Mahasiswa belum mengajukan KRS ini.";

   return krs.sudah_bernilai
      ? "KRS sudah disetujui dan sudah memiliki nilai, jadi tidak bisa dibuka kembali."
      : "KRS sudah disetujui. Buka kembali bila mahasiswa perlu mengubahnya.";
};

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<Partial<DetailKrs>>({ endpoint, id });
   const krs = content.id ? (content as DetailKrs) : null;

   return (
      <Skeleton loading={isLoading} name="data_table">
         <CardDetail title="Persetujuan KRS" endpoint={endpoint}>
            {krs ? <Isi krs={krs} /> : <TidakDitemukan />}
         </CardDetail>
      </Skeleton>
   );
}

function Isi({ krs }: Readonly<{ krs: DetailKrs }>) {
   const data: [string, ReactNode][] = [
      ["NIM", krs.nim],
      ["Nama Mahasiswa", krs.nama_mahasiswa],
      ["Program Studi", joinNullable(krs.jenjang_prodi, krs.nama_prodi)],
      ["Angkatan", krs.angkatan],
      ["Periode", krs.nama_periode],
      ["Semester", krs.semester ?? "-"],
      ["Status Mahasiswa", krs.status_mahasiswa],
      ["SKS Diambil / Batas", `${krs.total_sks} / ${krs.batas_sks}`],
   ];

   return (
      <div className="space-y-4">
         <div className="flex flex-col gap-3 rounded-lg border p-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
               <StatusKrsBadge status={krs.status} />
               <p className="text-muted-foreground text-sm">{getKeterangan(krs)}</p>
               {krs.catatan && <p className="text-sm whitespace-pre-line wrap-anywhere">Catatan sebelumnya: {krs.catatan}</p>}
            </div>
            {krs.periode_aktif && (
               <div className="flex shrink-0 flex-wrap gap-2">
                  {krs.status === "PENGAJUAN" && <SetujuiKrs id_krs={[krs.id]} label="Setujui" disabled={krs.alasan !== null} />}
                  {(krs.status === "PENGAJUAN" || krs.status === "DISETUJUI") && !krs.sudah_bernilai && (
                     <KembalikanKrs id={krs.id} status={krs.status} />
                  )}
               </div>
            )}
         </div>
         <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.map(([label, value]) => (
               <div key={label}>
                  <dt className="text-muted-foreground text-sm">{label}</dt>
                  <dd className="font-medium wrap-anywhere">{value}</dd>
               </div>
            ))}
         </dl>
         <DataTable data={krs.kelas} columns={columns} total={krs.kelas.length} usePagination={false} />
      </div>
   );
}

function TidakDitemukan() {
   return (
      <Empty>
         <EmptyHeader>
            <EmptyTitle>KRS tidak ditemukan</EmptyTitle>
            <EmptyDescription>Muat ulang halaman atau kembali ke daftar.</EmptyDescription>
         </EmptyHeader>
      </Empty>
   );
}
