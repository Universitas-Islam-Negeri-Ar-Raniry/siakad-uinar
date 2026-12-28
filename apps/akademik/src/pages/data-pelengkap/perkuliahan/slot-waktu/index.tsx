import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { SlotWaktu } from "@/lib/types/slot_waktu";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan";

const columnsPagi = (onDelete: (id: string) => void) =>
   defineColumns<SlotWaktu>()<unknown>([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<SlotWaktu, unknown>) => {
            return <DataTableAction url={`${endpoint}/slot-waktu`} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "waktu",
         header: "Waktu Pagi (06:00-12:00)",
      },
   ]);

const columnsSiang = (onDelete: (id: string) => void) =>
   defineColumns<SlotWaktu>()<unknown>([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<SlotWaktu, unknown>) => {
            return <DataTableAction url={`${endpoint}/slot-waktu`} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "waktu",
         header: "Waktu Siang (12:00-18:00)",
      },
   ]);

const columnsMalam = (onDelete: (id: string) => void) =>
   defineColumns<SlotWaktu>()<unknown>([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<SlotWaktu, unknown>) => {
            return <DataTableAction url={`${endpoint}/slot-waktu`} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "waktu",
         header: "Waktu Malam (18:00-24:00)",
      },
   ]);

export default function Index() {
   const { content, isLoading } = useGetQueryDetail<{
      pagi: SlotWaktu[];
      siang: SlotWaktu[];
      malam: SlotWaktu[];
   }>({
      endpoint,
      id: "slot-waktu",
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/slot-waktu`,
      refetchQuery: [[`${endpoint}/slot-waktu`]],
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <Card>
         <CardHeader>
            <CardTitle>Daftar Slot Waktu</CardTitle>
            <CardDescription>Menampilkan daftar seluruh slot waktu yang tersedia pada sistem.</CardDescription>
            <CardAction>
               <Button asChild>
                  <Link to={`${endpoint}/slot-waktu/forms`}>
                     <Plus /> Tambah
                  </Link>
               </Button>
            </CardAction>
         </CardHeader>
         <CardContent>
            <div className="row">
               <div className="col-12 col-md-4">
                  <DataTable
                     total={content?.pagi.length ?? 0}
                     columns={columnsPagi((id: string) => handleDelete.mutate(id))}
                     data={content?.pagi ?? []}
                  />
               </div>
               <div className="col-12 col-md-4">
                  <DataTable
                     total={content?.siang.length ?? 0}
                     columns={columnsSiang((id: string) => handleDelete.mutate(id))}
                     data={content?.siang ?? []}
                  />
               </div>
               <div className="col-12 col-md-4">
                  <DataTable
                     total={content?.malam.length ?? 0}
                     columns={columnsMalam((id: string) => handleDelete.mutate(id))}
                     data={content?.malam ?? []}
                  />
               </div>
            </div>
         </CardContent>
      </Card>
   );
}
