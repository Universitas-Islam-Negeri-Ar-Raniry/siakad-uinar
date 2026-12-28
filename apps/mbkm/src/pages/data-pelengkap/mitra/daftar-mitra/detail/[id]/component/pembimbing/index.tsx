import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { withForm } from "@/hooks/form";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { mapPembimbingInstansiToFormValues, type PembimbingInstansi } from "@/lib/types/pembimbing_instansi";
import { refetchByMatcher } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { useEffect } from "react";
import { defaultValuesPembimbing, endpointPembimbing } from "../../../../utils";
import { FormsPembimbing, labelJenisKelamin } from "./forms";

const Pembimbing = withForm({
   defaultValues: defaultValuesPembimbing,
   props: {
      id_instansi: "" as string,
      openForms: false as boolean,
      detailID: "" as string,
      onEdit: (() => {}) as (id: string) => void,
   },
   render: function Render({ form, id_instansi, openForms, detailID, onEdit }) {
      const { results, isLoading } = useGetQuery<PembimbingInstansi>({
         endpoint: endpointPembimbing,
         usePagination: false,
         params: { id_instansi },
      });

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PembimbingInstansi>({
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
         if (!detailID || isLoadingDetail || !contentDetail?.id) return;
         form.reset(
            {
               ...defaultValuesPembimbing,
               ...mapPembimbingInstansiToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );
      }, [contentDetail, detailID, form, isLoadingDetail]);

      return (
         <div className="mt-4">
            <Separator />

            {openForms && (
               <div className="mt-4">
                  <FormsPembimbing form={form} isLoadingDetail={Boolean(detailID) && isLoadingDetail} />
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

export default Pembimbing;

const formatNamaLengkap = ({ gelar_depan, nama_pegawai, gelar_belakang }: PembimbingInstansi) => {
   const nama = [gelar_depan, nama_pegawai].filter(Boolean).join(" ");
   return gelar_belakang ? `${nama}, ${gelar_belakang}` : nama;
};

const columns = (onDelete: (id: string) => void, onEdit: (id: string) => void) =>
   defineColumns<PembimbingInstansi>()([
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
         header: "nama pegawai",
         accessorKey: "nama_pegawai",
         cell: ({ row }) => formatNamaLengkap(row.original),
      },
      {
         header: "jenis kelamin",
         accessorKey: "jekel",
         cell: ({ getValue }) => labelJenisKelamin[String(getValue())] ?? "",
         meta: {
            className: "w-30",
         },
      },
      {
         header: "agama",
         accessorKey: "agama.nama",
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
