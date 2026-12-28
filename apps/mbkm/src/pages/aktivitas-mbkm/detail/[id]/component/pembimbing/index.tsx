import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { withForm } from "@/hooks/form";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { mapPembimbingAktivitasMbkmToFormValues, type PembimbingAktivitasMbkm } from "@/lib/types/pembimbing_aktivitas_mbkm";
import { refetchByMatcher } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { useEffect } from "react";
import { defaultValuesPembimbing, endpointPembimbing } from "../../../../utils";
import { FormsPembimbing } from "./forms";

const Pembimbing = withForm({
   defaultValues: defaultValuesPembimbing,
   props: {
      id_aktivitas_mbkm: "" as string,
      openForms: false as boolean,
      detailID: "" as string,
      onEdit: (() => {}) as (id: string) => void,
   },
   render: function Render({ form, id_aktivitas_mbkm, openForms, detailID, onEdit }) {
      const { results, isLoading } = useGetQuery<PembimbingAktivitasMbkm>({
         endpoint: endpointPembimbing,
         usePagination: false,
         params: { id_aktivitas_mbkm },
      });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PembimbingAktivitasMbkm>({
         endpoint: endpointPembimbing,
         id: detailID,
      });

      const handleDelete = useDeleteMutation({
         url: endpointPembimbing,
         onSuccessCallback: ({ success }) => {
            if (success) refetchByMatcher(endpointPembimbing);
         },
      });

      useEffect(() => {
         if (!detailID || isLoadingDetail || contentDetail?.id !== detailID) return;
         form.reset(
            {
               ...defaultValuesPembimbing,
               ...mapPembimbingAktivitasMbkmToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );
      }, [contentDetail, detailID, form, isLoadingDetail]);

      if (openForms) {
         return (
            <div className="mt-4">
               <FormsPembimbing form={form} isLoadingDetail={Boolean(detailID) && isLoadingDetail} />
            </div>
         );
      }

      return (
         <Skeleton loading={isLoading} name="data_table">
            <DataTable
               className="mt-4"
               usePagination={false}
               total={results.length}
               data={results}
               columns={columns((id: string) => handleDelete.mutate(id), onEdit)}
            />
         </Skeleton>
      );
   },
});

export default Pembimbing;

const columns = (onDelete: (id: string) => void, onEdit: (id: string) => void) =>
   defineColumns<PembimbingAktivitasMbkm>()([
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
         header: "ke",
         accessorKey: "pembimbing_ke",
         meta: {
            className: "text-center w-15",
         },
      },
      {
         header: "jenis pembimbing",
         accessorKey: "jenis_pembimbing.nama",
      },
      {
         header: "nip",
         accessorKey: "nip",
         meta: {
            className: "w-45",
         },
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
      {
         header: "telepon",
         accessorKey: "telepon",
      },
      {
         header: "email",
         accessorKey: "email",
      },
   ]);
