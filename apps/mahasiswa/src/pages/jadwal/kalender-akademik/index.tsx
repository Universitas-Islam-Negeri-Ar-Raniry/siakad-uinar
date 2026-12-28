import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { CalendarRange } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import { useState } from "react";
import {
   endpoint,
   formatRentangTanggal,
   getStatusKegiatan,
   type KalenderAkademik,
   type PeriodeKalender,
   type StatusKegiatan,
} from "./utils";

const statusBadge: Record<StatusKegiatan, React.ReactNode> = {
   BERLANGSUNG: <Badge className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">sedang berlangsung</Badge>,
   AKAN_DATANG: <Badge variant="outline">akan datang</Badge>,
   SELESAI: (
      <Badge variant="secondary" className="text-muted-foreground">
         selesai
      </Badge>
   ),
};

const columns = defineColumns<KalenderAkademik>()([
   {
      header: "no",
      meta: { className: "text-center w-20" },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "tanggal",
      meta: { className: "w-64" },
      cell: ({ row }) => formatRentangTanggal(row.original.tanggal_mulai, row.original.tanggal_selesai),
   },
   {
      header: "kegiatan",
      cell: ({ row }) => {
         const { kegiatan_akademik, libur_akademik, keterangan } = row.original;

         return (
            <div className="space-y-1">
               <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{kegiatan_akademik.nama}</span>
                  {libur_akademik && <Badge variant="destructive">{libur_akademik.nama}</Badge>}
               </div>
               {keterangan && <div className="text-muted-foreground text-sm">{keterangan}</div>}
            </div>
         );
      },
   },
   {
      header: "status",
      meta: { className: "text-center w-40" },
      cell: ({ row }) => statusBadge[getStatusKegiatan(row.original)],
   },
]);

export default function Index() {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results: periode, isLoading: isLoadingPeriode } = useGetQuery<PeriodeKalender>({
      endpoint: `${endpoint}/options`,
      usePagination: false,
   });

   const defaultPeriode = periode.find((item) => item.status === "AKTIF") ?? periode[0];
   const selectedPeriode = idPeriode || (defaultPeriode ? String(defaultPeriode.id_periode) : "");

   const { results, isLoading } = useGetQuery<KalenderAkademik>({
      endpoint,
      params: { id_periode: selectedPeriode },
      usePagination: false,
      enabled: !!selectedPeriode,
   });

   return (
      <Skeleton loading={isLoadingPeriode || (!!selectedPeriode && isLoading)} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Kalender Akademik</CardTitle>
               <CardDescription>Menampilkan jadwal kegiatan akademik dan hari libur pada setiap periode.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {periode.length > 0 ? (
                  <>
                     <SelectControl
                        className="sm:w-64"
                        aria-label="Periode"
                        placeholder="Pilih periode"
                        value={selectedPeriode}
                        onChange={setIdPeriode}
                        options={periode.map((item) => ({
                           value: String(item.id_periode),
                           label: item.status === "AKTIF" ? `${item.nama} (aktif)` : item.nama,
                        }))}
                     />
                     <DetailSection
                        icon={CalendarRange}
                        title="Kegiatan Akademik"
                        description="Kegiatan yang sedang berlangsung ditandai dengan latar hijau."
                     >
                        <DataTable
                           showTotal={false}
                           data={results}
                           columns={columns}
                           usePagination={false}
                           rowClassName={(row) => (getStatusKegiatan(row) === "BERLANGSUNG" ? "bg-emerald-50/60" : "")}
                        />
                     </DetailSection>
                  </>
               ) : (
                  !isLoadingPeriode && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Kalender akademik belum tersedia</EmptyTitle>
                           <EmptyDescription>Belum ada jadwal kegiatan akademik yang diterbitkan.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
