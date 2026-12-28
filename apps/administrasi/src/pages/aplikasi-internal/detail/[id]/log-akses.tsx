import { DataTable } from "@/components/data-table";
import { GagalMemuat } from "@/components/gagal-memuat";
import { Badge } from "@/components/ui/badge";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { endpoint, hasilAkses, type HasilAkses, type LogAkses as BarisLog } from "../../utils";

const varianHasil: Record<HasilAkses, "secondary" | "outline" | "destructive"> = {
   Berhasil: "secondary",
   Ditolak: "outline",
   "Galat server": "destructive",
};

export default function LogAkses({ idAplikasi }: { idAplikasi: string }) {
   const { results, total, isLoading, error, refetch, page, setPage } = useGetQuery<BarisLog>({
      endpoint: `${endpoint}/${idAplikasi}/log-akses`,
   });

   return (
      <section className="space-y-3">
         <div>
            <h3 className="font-medium">Log akses</h3>
            <p className="text-muted-foreground text-sm">Permintaan dari aplikasi ini, terbaru lebih dulu. Log disimpan selama 90 hari.</p>
         </div>
         {error ? (
            <GagalMemuat title="Log akses" onRetry={() => void refetch()} />
         ) : (
            <Skeleton
               loading={isLoading}
               name="aplikasi_internal_detail_log_akses"
               fallback={<p className="text-muted-foreground text-sm">Memuat log akses...</p>}
            >
               {total === 0 ? (
                  <p className="text-muted-foreground rounded-md border p-4 text-center text-sm">Belum ada permintaan dari aplikasi ini.</p>
               ) : (
                  <DataTable columns={columns} data={results} total={total} page={page} onPageChange={setPage} />
               )}
            </Skeleton>
         )}
      </section>
   );
}

const columns = defineColumns<BarisLog>()([
   {
      header: "waktu",
      cell: ({ row }) => formatTanggalID(row.original.waktu, "dd MMM yyyy, HH:mm:ss"),
   },
   {
      header: "key",
      cell: ({ row }) => (row.original.awalan ? <span className="font-mono">siakad_{row.original.awalan}</span> : "-"),
   },
   {
      header: "endpoint",
      cell: ({ row }) => <span className="font-mono break-all">{row.original.endpoint}</span>,
   },
   {
      header: "hasil",
      cell: ({ row }) => {
         const hasil = hasilAkses(row.original.kode_respons);

         return (
            <Badge variant={varianHasil[hasil]}>
               {row.original.kode_respons} {hasil}
            </Badge>
         );
      },
   },
   {
      header: "durasi",
      cell: ({ row }) => `${formatNumber(row.original.durasi_ms)} ms`,
      meta: { className: "text-right tabular-nums" },
   },
   {
      header: "alamat IP",
      cell: ({ row }) => <span className="font-mono">{row.original.ip}</span>,
   },
]);
