import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import type { StatusHadir } from "@/lib/types/status_hadir";
import type { CellContext } from "@tanstack/react-table";
import { Check, X } from "lucide-react";

const endpoint = "/data-pelengkap/perkuliahan/status-hadir";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<StatusHadir>()<unknown>([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<StatusHadir, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} useDelete={false} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "terhitung_hadir",
         header: "terhitung hadir?",
         meta: {
            className: "text-center",
         },
         cell: ({ getValue }: CellContext<StatusHadir, unknown>) => {
            return getValue() === "IYA" ? <Check className="mx-auto" /> : <X className="mx-auto" />;
         },
      },
      {
         accessorKey: "berlaku_untuk_dosen",
         header: "berlaku untuk dosen?",
         meta: {
            className: "text-center",
         },
         cell: ({ getValue }: CellContext<StatusHadir, unknown>) => {
            return getValue() === "IYA" ? <Check className="mx-auto" /> : <X className="mx-auto" />;
         },
      },
      {
         accessorKey: "berlaku_untuk_mahasiswa",
         header: "berlaku untuk mahasiswa?",
         meta: {
            className: "text-center",
         },
         cell: ({ getValue }: CellContext<StatusHadir, unknown>) => {
            return getValue() === "IYA" ? <Check className="mx-auto" /> : <X className="mx-auto" />;
         },
      },
   ]);

export default function Index() {
   return <CardTable title="Status Hadir" endpoint={endpoint} columns={columns} />;
}
