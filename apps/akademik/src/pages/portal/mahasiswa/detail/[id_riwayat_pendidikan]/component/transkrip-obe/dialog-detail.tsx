import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { defineColumns } from "@/lib/define-columns";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import type { PemetaanCplMk } from "@/lib/types/pemetaan_cpl_mk";
import { cn } from "@/lib/utils";

const columns = defineColumns<PemetaanCplMk>()([
   {
      header: "sem",
      meta: {
         className: "text-center",
      },
      accessorFn: (row) => String((row.matakuliah.matakuliah_kurikulum as unknown as { semester?: number } | null | undefined)?.semester),
   },
   {
      header: "kode mk",
      meta: {
         className: "text-center",
      },
      accessorFn: (row) => row.matakuliah.kode,
   },
   {
      header: "nama mk",
      accessorFn: (row) => row.matakuliah.nama,
   },
   {
      header: "sks",
      meta: {
         className: "text-center",
      },
      accessorFn: (row) => String(row.matakuliah.sks),
   },
   {
      header: "status",
      meta: {
         className: "text-center",
      },
      accessorFn: (row) => (row.matakuliah.matakuliah_kurikulum as unknown as { status?: string } | null | undefined)?.status,
      cell: ({ getValue }) => {
         let className = "";

         if (getValue() === "WAJIB") {
            className = "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300";
         }

         return (
            <Badge variant="outline" className={cn(className)}>
               {getValue()}
            </Badge>
         );
      },
   },
   {
      header: "nilai cpl",
      meta: {
         className: "text-center",
      },
      accessorFn: (row) =>
         String(
            (
               row.matakuliah.matakuliah_kurikulum as unknown as
                  | { status?: string; kelas_kuliah?: { krs_detail?: { nilai_angka?: number } | null } | null }
                  | null
                  | undefined
            )?.kelas_kuliah?.krs_detail?.nilai_angka ?? "",
         ),
   },
]);

export default function DialogDetail({ total, value, original }: { total: string; value: string; original: ManajemenCpl }) {
   return (
      <Dialog>
         <DialogTrigger asChild>
            <Badge
               variant="outline"
               className="cursor-pointer rounded-none font-bold bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
            >
               {total} / {value}
            </Badge>
         </DialogTrigger>
         <DialogContent className="max-w-4xl max-h-280">
            <DialogHeader>
               <DialogTitle>Detail Capaian Pembelajaran Lulusan</DialogTitle>
               <DialogDescription>
                  Menampilkan detail capaian pembelajaran lulusan yang telah ditetapkan, termasuk indikator dan pemetaan capaian pada mata
                  kuliah.
               </DialogDescription>
            </DialogHeader>
            <div className="row">
               <DetailList col="12">
                  <DetailItem label={original.kode} value={original.deskripsi} />
               </DetailList>
            </div>
            <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-auto px-4">
               <DataTable
                  usePagination={false}
                  columns={columns}
                  data={original.pemetaan_cpl_mk ?? []}
                  total={original.pemetaan_cpl_mk.length ?? 0}
               />
            </div>
         </DialogContent>
      </Dialog>
   );
}
