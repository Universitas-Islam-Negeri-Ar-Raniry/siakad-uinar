import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { withForm } from "@/hooks/form";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import type { MatakuliahKonversiMbkm } from "@/lib/types/matakuliah_konversi_mbkm";
import { refetchByMatcher } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { defaultValuesMatakuliahKonversi, endpointMatakuliahKonversi } from "../../../../utils";
import { FormsMatakuliahKonversi } from "./forms";

const MatakuliahKonversi = withForm({
   defaultValues: defaultValuesMatakuliahKonversi,
   props: {
      id_aktivitas_mbkm: "" as string,
      openForms: false as boolean,
   },
   render: function Render({ form, id_aktivitas_mbkm, openForms }) {
      const { results, isLoading } = useGetQuery<MatakuliahKonversiMbkm>({
         endpoint: endpointMatakuliahKonversi,
         usePagination: false,
         params: { id_aktivitas_mbkm },
      });

      const handleDelete = useDeleteMutation({
         url: endpointMatakuliahKonversi,
         onSuccessCallback: ({ success }) => {
            if (success) refetchByMatcher(endpointMatakuliahKonversi);
         },
      });

      if (openForms) {
         return <FormsMatakuliahKonversi form={form} id_aktivitas_mbkm={id_aktivitas_mbkm} />;
      }

      return (
         <Skeleton loading={isLoading} name="data_table">
            <DataTable
               className="mt-4"
               usePagination={false}
               total={results.length}
               data={results}
               columns={columns((id: string) => handleDelete.mutate(id))}
            />
         </Skeleton>
      );
   },
});

export default MatakuliahKonversi;

const columns = (onDelete: (id: string) => void) =>
   defineColumns<MatakuliahKonversiMbkm>()([
      {
         header: "aksi",
         cell: ({ row }) => <DataTableAction id={String(row.original.id)} useDetail={false} useEdit={false} onDelete={onDelete} />,
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "kode",
         accessorKey: "matakuliah_kurikulum.matakuliah.kode",
         meta: {
            className: "w-40",
         },
      },
      {
         header: "nama mata kuliah",
         accessorKey: "matakuliah_kurikulum.matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "matakuliah_kurikulum.matakuliah.sks",
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "semester",
         accessorKey: "matakuliah_kurikulum.semester",
         meta: {
            className: "text-center w-25",
         },
      },
   ]);
