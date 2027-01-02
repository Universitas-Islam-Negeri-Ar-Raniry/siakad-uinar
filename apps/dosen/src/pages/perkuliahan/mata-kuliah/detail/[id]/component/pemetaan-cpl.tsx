import { DataTable } from "@/components/data-table";
import { RichTextDwibahasa } from "@/components/rich-text";
import type { ColumnDef } from "@tanstack/react-table";
import type { Cpl, TabProps } from "../types";
import { Kosong } from "@/components/kosong";
import { Ringkasan } from "./ringkasan";

const columns: ColumnDef<Cpl>[] = [
   { id: "no", header: "no.", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "kode", header: "kode cpl", meta: { className: "w-32 text-center" } },
   {
      accessorKey: "deskripsi",
      header: "capaian pembelajaran lulusan (CPL)",
      cell: ({ row }) => <RichTextDwibahasa id={row.original.deskripsi} en={row.original.deskripsi_en} />,
      meta: { className: "min-w-64" },
   },
];

export function PemetaanCpl({ matakuliah }: TabProps) {
   return (
      <div className="space-y-4">
         <Ringkasan matakuliah={matakuliah} pemberitahuan="Pemetaan CPL ke mata kuliah ini diatur melalui modul Akademik." />
         {matakuliah.cpl.length === 0 ? (
            <Kosong title="Belum ada pemetaan CPL" description="Belum ada CPL yang dipetakan ke mata kuliah ini." />
         ) : (
            <DataTable columns={columns} data={matakuliah.cpl} usePagination={false} showTotal={false} />
         )}
      </div>
   );
}
