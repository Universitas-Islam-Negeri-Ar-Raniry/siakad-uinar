import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ManajemenPl } from "@/lib/types/manajemen_pl";
import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";
import { sanitizeRichText } from "@/lib/sanitize";
import type { PemetaanPlCpl } from "@/lib/types/pemetaan_pl_cpl";
import type { CellContext } from "@tanstack/react-table";
import { Skeleton } from "boneyard-js/react";

export default function Index({ content, endpoint }: { endpoint: string; content: ManajemenCapaian }) {
   const { isLoading, content: contentDetail } = useGetQueryDetail<{
      manajemen_pl: ManajemenPl[];
      manajemen_cpl: ManajemenCpl[];
      pemetaan_pl_cpl: PemetaanPlCpl[];
   }>({
      endpoint,
      params: {
         id_manajemen_capaian: String(content.id),
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
      },
   });

   const columnManajemenCPL =
      contentDetail?.manajemen_cpl?.map((item) => ({
         header: item.kode,
         meta: {
            className: "text-center w-25",
            tooltip: item.deskripsi,
         },
         cell: ({ row }: CellContext<ManajemenPl, unknown>) => {
            const { original } = row;
            const nilai =
               contentDetail?.pemetaan_pl_cpl?.find((e) => e.id_manajemen_pl === original.id && e.id_manajemen_cpl === item.id)?.nilai ?? 0;

            return nilai > 0 ? nilai : "-";
         },
      })) ?? [];

   const columns = defineColumns<ManajemenPl>()([
      {
         accessorKey: "kode",
         header: "kode pl",
         meta: {
            className: "w-30 text-center",
         },
      },
      {
         header: "profil lulusan",
         cell: ({ row }) => {
            const { original } = row;
            return <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.profil_lulusan) }} />;
         },
      },
      {
         header: "pemetaan pl -> cpl",
         meta: {
            className: "text-center",
         },
         columns: [...columnManajemenCPL],
      },
   ]);

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable total={contentDetail?.manajemen_pl?.length ?? 0} columns={columns} data={contentDetail?.manajemen_pl ?? []} />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
