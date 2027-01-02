import { DataTable } from "@/components/data-table";
import { RichTextDwibahasa } from "@/components/rich-text";
import type { ColumnDef } from "@tanstack/react-table";
import type { Cpmk, TabProps } from "../types";
import { Kosong } from "@/components/kosong";
import { Ringkasan } from "./ringkasan";

const columns: ColumnDef<Cpmk>[] = [
   { accessorKey: "kode", header: "kode cpmk", meta: { className: "w-32 text-center" } },
   {
      accessorKey: "deskripsi",
      header: "deskripsi cpmk",
      cell: ({ row }) => <RichTextDwibahasa id={row.original.deskripsi} en={row.original.deskripsi_en} />,
      meta: { className: "min-w-52" },
   },
];

export function DataCpmk({ matakuliah }: TabProps) {
   return (
      <div className="space-y-4">
         <Ringkasan matakuliah={matakuliah} pemberitahuan="CPMK mata kuliah ini diatur melalui modul Akademik." />
         {matakuliah.cpmk.length === 0 ? (
            <Kosong title="Belum ada CPMK" description="Capaian pembelajaran mata kuliah ini belum diisi." />
         ) : (
            <DataTable columns={columns} data={matakuliah.cpmk} usePagination={false} showTotal={false} />
         )}
      </div>
   );
}
