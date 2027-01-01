import { endpoint, type DetailProps } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DataTable } from "@/components/data-table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { refetchByMatcher } from "@/lib/utils";
import type { StatusSemester } from "@/lib/types/status_semester";
import { defineColumns } from "@/lib/define-columns";
import type { CellContext } from "@tanstack/react-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { Skeleton } from "boneyard-js/react";
import { useIsOperator } from "@/lib/akses-operator";
import type { Dispatch, SetStateAction } from "react";

export default function Index({
   setIDEdit,
   content,
   setOpenForms,
}: {
   content: DetailProps;
   setIDEdit: Dispatch<SetStateAction<string>>;
   setOpenForms: Dispatch<SetStateAction<boolean>>;
}) {
   const isOperator = useIsOperator();

   const { content: contentDetail, isLoading } = useGetQueryDetail<StatusSemester[]>({
      endpoint: `${endpoint}/status-semester`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/status-semester`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(`${endpoint}/status-semester`);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <DataTable
            className="mt-4"
            total={contentDetail.length ?? 0}
            columns={columns((id: string) => handleDelete.mutate(id), setIDEdit ?? (() => {}), setOpenForms).slice(isOperator ? 1 : 0)}
            data={contentDetail ?? []}
         />
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void, setIDEdit: (id: string) => void, setOpenForms: Dispatch<SetStateAction<boolean>>) =>
   defineColumns<StatusSemester>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<StatusSemester, unknown>) => {
            return (
               <DataTableAction
                  id={String(getValue())}
                  onDelete={onDelete}
                  useDetail={false}
                  customEditButton={
                     <Button
                        className="h-6"
                        variant="outline"
                        onClick={() => {
                           setOpenForms(true);
                           setIDEdit(String(getValue()));
                        }}
                     >
                        <Edit />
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
         header: "periode",
         accessorKey: "periode.nama",
      },
      {
         header: "semester",
         accessorKey: "semester",
         meta: { className: "text-center" },
      },
      {
         header: "status",
         accessorKey: "status_mahasiswa.nama",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "sks",
         accessorKey: "sks_semester",
         meta: {
            className: "text-center",
            tooltip: "SKS Semester",
         },
      },
      {
         header: "ips",
         accessorKey: "ips",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "total sks",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "tempuh",
               accessorKey: "total_sks",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "total",
               accessorKey: "total_sks_pakai",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "lulus",
               accessorKey: "total_sks_lulus",
               meta: {
                  className: "text-center",
               },
            },
         ],
      },
      {
         header: "ipk",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "total",
               accessorKey: "ipk",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "lulus",
               accessorKey: "ipk_lulus",
               meta: {
                  className: "text-center",
               },
            },
         ],
      },
   ]);
