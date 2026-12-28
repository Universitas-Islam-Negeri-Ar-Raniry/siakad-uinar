import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { defineColumns } from "@/lib/define-columns";
import type { PenanggungJawabAktivitas } from "@/lib/types/penanggung_jawab_aktivitas";
import { endpoint } from "../../../utils";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useParams } from "react-router-dom";

export default function PenanggungJawab({ content }: { content: PenanggungJawabAktivitas[] }) {
   const { id } = useParams();

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/penanggung-jawab`,
      refetchQuery: [[`${endpoint}/${id}`]],
      params: {
         id_aktivitas_prestasi: String(id),
      },
   });

   return (
      <FieldSet className="mt-4">
         <FieldLegend>Penanggung Jawab</FieldLegend>
         <FieldGroup>
            <DataTable usePagination={false} showTotal={false} data={content} columns={columns((id: string) => handleDelete.mutate(id))} />
         </FieldGroup>
      </FieldSet>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PenanggungJawabAktivitas>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} useDetail={false} onDelete={onDelete} useEdit={false} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "nip",
         accessorKey: "nip",
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
   ]);
