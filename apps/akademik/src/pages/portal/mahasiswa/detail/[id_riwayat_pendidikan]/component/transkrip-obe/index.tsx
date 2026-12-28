import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint, type DetailProps } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useGetQuery } from "@/hooks/use-get-query";
import { Badge } from "@/components/ui/badge";
import { enumToLabel } from "@/lib/utils";
import DialogDetail from "./dialog-detail";
import { lazy } from "react";
import { hitungCPLTercapai, type ResponseTranskripOBE } from "./utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const SectionCard = lazy(() => import("./section-card"));
const Grafik = lazy(() => import("./grafik"));

const columns = defineColumns<ResponseTranskripOBE>()([
   {
      header: "kode cpl",
      accessorKey: "kode",
      meta: {
         className: "text-center w-30",
      },
   },
   {
      header: "deskripsi cpl",
      accessorKey: "deskripsi",
   },
   {
      header: "target & evaluasi cpl",
      meta: {
         className: "text-center",
      },
      columns: [
         {
            header: "target",
            accessorKey: "target",
            meta: {
               className: "text-center",
            },
         },
         {
            header: "rerata",
            accessorFn: (row) => String(row.rerata > 0 ? row.rerata : ""),
            meta: {
               className: "text-center",
            },
         },
         {
            header: "status",
            accessorFn: (row) => {
               if (row.mk_diambil > 0) {
                  return row.rerata >= row.target ? (row.rerata > 0 ? "sudah_memenuhi" : "belum_memenuhi") : "belum_memenuhi";
               } else {
                  return "belum_dinilai";
               }
            },
            meta: {
               className: "text-center",
            },
            cell: ({ getValue }) => {
               const status = (value: string) => {
                  switch (value) {
                     case "sudah_memenuhi":
                        return "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300";
                     case "belum_memenuhi":
                        return "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300";
                     case "belum_dinilai":
                        return "bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300";
                  }
               };

               return (
                  <Badge variant="outline" className={status(getValue())}>
                     {enumToLabel(getValue())}
                  </Badge>
               );
            },
         },
      ],
   },
   {
      header: "monitoring cpl",
      meta: {
         className: "text-center",
      },
      columns: [
         {
            header: "capaian",
            accessorFn: (row) => String(row.capaian > 0 ? row.capaian : ""),
            meta: {
               className: "text-center",
            },
         },
         {
            header: "progress",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               const { original } = row;

               return <DialogDetail total={String(original.mk_diambil)} value={String(original.mk_pemetaan)} original={original} />;
            },
         },
      ],
   },
]);

export default function Index({ content }: { content: DetailProps }) {
   const { results, isLoading: isLoadingDetail } = useGetQuery<ResponseTranskripOBE>({
      endpoint: `${endpoint}/transkrip-obe`,
      params: {
         id_tahun_kurikulum: String(content.riwayat_pendidikan.id_tahun_kurikulum),
         id_program_studi: String(content.riwayat_pendidikan.id_prodi),
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
   });

   const mk_diambil = results?.reduce((total, item) => total + Number(item.mk_diambil || 0), 0) ?? 0;
   const hitung_total_nilai = results?.reduce((total, item) => total + Number(item.total_nilai || 0), 0) ?? 0;
   const rerata_cpl = Number(hitung_total_nilai / mk_diambil) || 0;

   return (
      <Skeleton loading={isLoadingDetail} name="portal_mahasiswa_detail_transkrip_obe" className="mt-4">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <BoneSuspense name="portal_mahasiswa_detail_transkrip_obe_section_card">
                  <SectionCard
                     total_cpl={results.length}
                     cpl_tercapai={hitungCPLTercapai(results)}
                     rerata_cpl={rerata_cpl}
                     mk_diambil={mk_diambil}
                  />
               </BoneSuspense>
               <BoneSuspense name="portal_mahasiswa_detail_transkrip_obe_grafik">
                  <Grafik results={results} />
               </BoneSuspense>
               <DataTable usePagination={false} columns={columns} data={results ?? []} total={results.length ?? 0} />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
