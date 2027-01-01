import { Skeleton } from "boneyard-js/react";
import { DataTable } from "@/components/data-table";
import { StatusLulusBadge } from "@/components/status-lulus-badge";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { LulusMatkul } from "@/lib/types/lulus_matkul";
import { endpoint } from "../../utils";
import { GagalMemuatTab, KeadaanTab } from "../keadaan-tab";

type MatakuliahMengulang = {
   id: string;
   kode: string;
   nama: string;
   sks: number | null;
   hasil: LulusMatkul | null;
   riwayat: { id_periode: number; periode: string; nilai_huruf: string | null }[];
};

const columns = defineColumns<MatakuliahMengulang>()([
   {
      header: "no",
      meta: { className: "text-center" },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "kode",
      accessorKey: "kode",
      meta: { className: "text-center" },
   },
   {
      header: "nama mata kuliah",
      accessorKey: "nama",
   },
   {
      header: "sks",
      accessorKey: "sks",
      meta: { className: "text-center" },
   },
   {
      header: "diambil",
      meta: { className: "text-center" },
      cell: ({ row }) => `${row.original.riwayat.length} kali`,
   },
   {
      header: "riwayat nilai",
      cell: ({ row }) => (
         <ul className="space-y-1">
            {row.original.riwayat.map((item, index) => (
               <li key={`${item.id_periode}-${index}`}>
                  {item.periode}:{" "}
                  {item.nilai_huruf ? (
                     <strong>{item.nilai_huruf}</strong>
                  ) : (
                     <span className="text-muted-foreground font-normal">belum ada nilai</span>
                  )}
               </li>
            ))}
         </ul>
      ),
   },
   {
      header: "hasil",
      meta: { className: "text-center" },
      cell: ({ row }) => (row.original.hasil ? <StatusLulusBadge status={row.original.hasil} /> : "-"),
   },
]);

export default function Index({ id_riwayat_pendidikan }: { id_riwayat_pendidikan: string }) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<MatakuliahMengulang[]>({
      endpoint: `${endpoint}/mk-mengulang`,
      params: { id_riwayat_pendidikan },
   });

   if (error) {
      return <GagalMemuatTab onCobaLagi={() => void refetch()} />;
   }

   const data = Array.isArray(content) ? content : [];

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         {data.length > 0 ? (
            <DataTable className="mt-4" usePagination={false} total={data.length} data={data} columns={columns} />
         ) : (
            <KeadaanTab
               judul="Tidak ada mata kuliah mengulang"
               keterangan="Belum ada mata kuliah yang diambil pada lebih dari satu periode dalam KRS yang disetujui."
            />
         )}
      </Skeleton>
   );
}
