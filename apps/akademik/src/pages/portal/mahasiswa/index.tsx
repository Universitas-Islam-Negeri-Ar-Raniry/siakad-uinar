import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { joinNullable } from "@/lib/utils";
import { useIsOperator } from "@/lib/akses-operator";
import { type CellContext } from "@tanstack/react-table";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";

const Filter = lazy(() => import("./component/filter"));

const endpoint = "/portal/mahasiswa";

const columns = (onDelete: (id: string) => void, isOperator: boolean) =>
   defineColumns<RiwayatPendidikan>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<RiwayatPendidikan, unknown>) => {
            return (
               <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useEdit={!isOperator} useDelete={!isOperator} />
            );
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "nim",
         header: "nim",
      },
      {
         accessorKey: "mahasiswa.nama_mahasiswa",
         header: "nama",
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "masuk",
         accessorKey: "periode.nama",
      },
      {
         header: "angkatan",
         meta: {
            className: "text-center",
         },
         cell: ({ row }) => {
            const { original } = row;
            return String(original.id_periode_masuk).slice(0, -1);
         },
      },
      {
         header: "smt",
         meta: {
            className: "text-center",
         },
         cell: ({ row }) => {
            const { original } = row;

            return original.status_semester.length > 0 ? original.status_semester[0].semester : "-";
         },
      },
      {
         header: "status",
         cell: ({ row }) => {
            const { original } = row;
            const { lulus_do } = original;

            if (lulus_do) {
               return lulus_do?.jenis_keluar?.nama;
            } else {
               return original.status_mahasiswa?.nama;
            }
         },
      },
   ]);

export default function Index() {
   const isOperator = useIsOperator();
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Record<string, string>>({});

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   const { results, isLoading, total, page, setPage } = useGetQuery<RiwayatPendidikan>({
      endpoint: endpoint ?? "",
      params,
   });

   const handleDelete = useDeleteMutation({
      url: endpoint ?? "",
      refetchQuery: [[endpoint]],
   });

   return (
      <Skeleton loading={isLoading} name="portal_mahasiswa">
         <Card>
            <CardHeader>
               <CardTitle>Daftar Mahasiswa</CardTitle>
               <CardDescription>Menampilkan daftar seluruh mahasiswa yang tersedia pada sistem.</CardDescription>
               {!isOperator && (
                  <CardAction>
                     <Button asChild>
                        <Link to={`${endpoint}/forms`}>
                           <Plus /> Tambah
                        </Link>
                     </Button>
                  </CardAction>
               )}
            </CardHeader>
            <CardContent className="space-y-4">
               <BoneSuspense name="portal_mahasiswa_filter">
                  <Filter
                     endpoint={endpoint}
                     search={search}
                     setSearch={setSearch}
                     handleSearch={handleSearch}
                     params={params}
                     setParams={setParams}
                  />
               </BoneSuspense>
               <div className="row">
                  <DataTable
                     total={total}
                     page={page}
                     onPageChange={setPage}
                     columns={columns((id: string) => handleDelete.mutate(id), isOperator)}
                     data={results}
                  />
               </div>
            </CardContent>
         </Card>
      </Skeleton>
   );
}
