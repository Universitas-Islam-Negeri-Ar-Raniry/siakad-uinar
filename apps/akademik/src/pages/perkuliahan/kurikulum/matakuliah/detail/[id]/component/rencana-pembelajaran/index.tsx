import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { RencanaPembelajaran } from "@/lib/types/rencana_pembelajaran";
import { refetchByMatcher } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Separator } from "@/components/ui/separator";
import { sanitizeRichText } from "@/lib/sanitize";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { endpoint } from "../../utils";
import type { Dispatch, SetStateAction } from "react";
import { Skeleton } from "boneyard-js/react";
import { isNonEmptyArray } from "@tanstack/react-form";

export default function Index({
   content,
   setEditForms,
   setIDEdit,
}: {
   content: Matakuliah & { periode_aktif: number };
   setEditForms: Dispatch<SetStateAction<boolean>>;
   setIDEdit: Dispatch<SetStateAction<string>>;
}) {
   const { content: contentDetail, isLoading: isLoading } = useGetQueryDetail<RencanaPembelajaran[]>({
      endpoint,
      id: "rencana-pembelajaran",
      params: {
         id_tahun_kurikulum: String(content.id_tahun_kurikulum),
         id_program_studi: String(content.id_program_studi),
         id_periode: String(content.periode_aktif),
         id_matakuliah: String(content.id),
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/rencana-pembelajaran`,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/rencana-pembelajaran`);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  total={isNonEmptyArray(contentDetail) ? contentDetail.length : 0}
                  columns={columns((id: string) => handleDelete.mutate(id), setEditForms, setIDEdit)}
                  data={isNonEmptyArray(contentDetail) ? contentDetail : []}
                  usePagination={false}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}

const columns = (
   onDelete: (id: string) => void,
   setEditForms: Dispatch<SetStateAction<boolean>>,
   setIDEdit: Dispatch<SetStateAction<string>>,
) =>
   defineColumns<RencanaPembelajaran>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<RencanaPembelajaran, unknown>) => {
            return (
               <DataTableAction
                  id={String(getValue())}
                  onDelete={onDelete}
                  customEditButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setIDEdit(String(getValue()));
                           setEditForms(true);
                        }}
                     >
                        <Edit />
                     </Button>
                  }
                  customDetailButton={
                     <Button className="h-6" variant="outline" onClick={() => setIDEdit(String(getValue()))}>
                        <Eye />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "sesi",
         header: "sesi",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "cpmk",
         cell: ({ row }) => {
            const { original } = row;

            return original.mapping_cpmk_pembelajaran.map((item, index, array) => (
               <div key={item.pemetaan_cpmk.kode}>
                  <div className="font-heading text-base">{item.pemetaan_cpmk.kode}</div>
                  <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(item.pemetaan_cpmk.deskripsi) }} />
                  {index !== array.length - 1 && <Separator className="m-2" />}
               </div>
            ));
         },
      },
      {
         header: "materi perkuliahan",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <div>
                  <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.materi) }} />
                  {original.materi_en && (
                     <>
                        <Separator className="m-2" />
                        <div className="italic" dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.materi_en) }} />
                     </>
                  )}
               </div>
            );
         },
      },
      {
         header: "indikator penilaian",
         cell: ({ row }) => {
            const { original } = row;
            return <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.indikator_penilaian) }} />;
         },
      },
      {
         header: "metode pembelajaran",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  <div>
                     <div className="font-heading text-base">Luring</div>
                     <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.metode_pembelajaran_luring) }} />
                  </div>
                  <div className="mt-2">
                     <div className="font-heading text-base">Daring</div>
                     <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.metode_pembelajaran_daring) }} />
                  </div>
               </>
            );
         },
      },
   ]);
