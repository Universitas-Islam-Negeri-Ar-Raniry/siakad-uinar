import { useGetQuery } from "@/hooks/use-get-query";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type DataTableGroupBy } from "./data-table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { type ReactNode } from "react";
import { Skeleton } from "boneyard-js/react";

type Props<T, TValue> = {
   title?: string;
   endpoint?: string;
   columns?: Array<ColumnDef<T, TValue>> | ((onDelete: (id: string) => void) => Array<ColumnDef<T, TValue>>);
   cardAction?: ReactNode;
   searchNode?: ReactNode;
   params?: Record<string, string>;
   usePagination?: boolean;
   enableRowSelection?: boolean;
   getRowId?: (row: T) => string;
   onSelectionChange?: (selectedRowIds: string[]) => void;
   groupBy?: DataTableGroupBy<T>;
   /** Nama bones boneyard; default `data_table` (dipakai bersama). Isi bila tabel punya kolom khusus yang perlu skeleton sendiri. */
   skeletonName?: string;
};

export default function CardTable<T, TValue = unknown>({
   title,
   endpoint,
   columns,
   cardAction,
   searchNode,
   params,
   usePagination = true,
   enableRowSelection,
   getRowId,
   onSelectionChange,
   groupBy,
   skeletonName = "data_table",
}: Props<T, TValue>) {
   const { results, isLoading, total, page, setPage } = useGetQuery({
      endpoint: endpoint ?? "",
      params,
   });

   const handleDelete = useDeleteMutation({
      url: endpoint ?? "",
      refetchQuery: [[endpoint]],
   });

   return (
      <Skeleton loading={isLoading} name={skeletonName}>
         <Card>
            <CardHeader>
               <CardTitle>Daftar {title}</CardTitle>
               <CardDescription>Menampilkan daftar seluruh {title?.toLowerCase()} yang tersedia pada sistem.</CardDescription>
               <CardAction>{cardAction}</CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
               {searchNode}
               <DataTable
                  total={total}
                  page={page}
                  onPageChange={setPage}
                  columns={typeof columns === "function" ? columns((id: string) => handleDelete.mutate(id)) : (columns ?? [])}
                  data={results as T[]}
                  usePagination={usePagination}
                  enableRowSelection={enableRowSelection}
                  getRowId={getRowId}
                  onSelectionChange={onSelectionChange}
                  groupBy={groupBy}
               />
            </CardContent>
         </Card>
      </Skeleton>
   );
}
