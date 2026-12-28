import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { withForm } from "@/hooks/form";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { mapPosisiPekerjaanMitraToFormValues, type PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";
import { refetchByMatcher } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { useEffect } from "react";
import { defaultValuesPosisiPekerjaan, endpointPosisiPekerjaan } from "../../../../utils";
import { FormsPosisiPekerjaan } from "./forms";

const PosisiPekerjaan = withForm({
   defaultValues: defaultValuesPosisiPekerjaan,
   props: {
      id_instansi: "" as string,
      openForms: false as boolean,
      detailID: "" as string,
      onEdit: (() => {}) as (id: string) => void,
   },
   render: function Render({ form, id_instansi, openForms, detailID, onEdit }) {
      const { results, isLoading } = useGetQuery<PosisiPekerjaanMitra>({
         endpoint: endpointPosisiPekerjaan,
         usePagination: false,
         params: { id_instansi },
      });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PosisiPekerjaanMitra>({
         endpoint: endpointPosisiPekerjaan,
         id: detailID,
      });

      const handleDelete = useDeleteMutation({
         url: endpointPosisiPekerjaan,
         onSuccessCallback: ({ success }) => {
            if (success) refetchByMatcher(endpointPosisiPekerjaan);
         },
      });

      useEffect(() => {
         if (!detailID || isLoadingDetail || !contentDetail?.id) return;
         form.reset(
            {
               ...defaultValuesPosisiPekerjaan,
               ...mapPosisiPekerjaanMitraToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, detailID, form, isLoadingDetail]);

      return (
         <div className="mt-4">
            <Separator />

            {openForms && (
               <div className="mt-4">
                  <FormsPosisiPekerjaan form={form} isLoadingDetail={Boolean(detailID) && isLoadingDetail} />
               </div>
            )}

            {!openForms && (
               <Skeleton className="mt-4" loading={isLoading} name="data_table">
                  <DataTable
                     className="mt-4"
                     usePagination={false}
                     total={results.length}
                     data={results}
                     columns={columns((id: string) => handleDelete.mutate(id), onEdit)}
                  />
               </Skeleton>
            )}
         </div>
      );
   },
});

export default PosisiPekerjaan;

const columns = (onDelete: (id: string) => void, onEdit: (id: string) => void) =>
   defineColumns<PosisiPekerjaanMitra>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const id = String(row.original.id);

            return (
               <DataTableAction
                  id={id}
                  useDetail={false}
                  onDelete={onDelete}
                  customEditButton={
                     <Button className="h-6" variant="outline" onClick={() => onEdit(id)}>
                        <Edit />
                     </Button>
                  }
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "posisi pekerjaan",
         accessorKey: "posisi_pekerjaan.nama",
      },
      {
         header: "aktif",
         accessorKey: "aktif",
         cell: ({ getValue }) => <StatusBadge status={String(getValue())} />,
         meta: {
            className: "text-center w-30",
         },
      },
   ]);
