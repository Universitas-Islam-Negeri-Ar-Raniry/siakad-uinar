import { useGetQuery } from "@/hooks/use-get-query";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./data-table";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { type ReactNode } from "react";
import { Skeleton } from "boneyard-js/react";
import type { LucideIcon } from "lucide-react";
import { DetailSection } from "./section-panel";

type Props<T, TValue> = {
   title?: string;
   /** Bila diisi, pencarian dan tabel dibungkus panel ber-header seperti pada form dan detail. */
   section?: {
      icon: LucideIcon;
      title: string;
      description: string;
   };
   endpoint?: string;
   columns?: Array<ColumnDef<T, TValue>> | ((onDelete: (id: string) => void) => Array<ColumnDef<T, TValue>>);
   cardAction?: ReactNode;
   searchNode?: ReactNode;
   params?: Record<string, string>;
   usePagination?: boolean;
   enableRowSelection?: boolean;
   getRowId?: (row: T) => string;
   onSelectionChange?: (selectedRowIds: string[]) => void;
};

export default function CardTable<T, TValue = unknown>({
   title,
   section,
   endpoint,
   columns,
   cardAction,
   searchNode,
   params,
   usePagination = true,
   enableRowSelection,
   getRowId,
   onSelectionChange,
}: Props<T, TValue>) {
   const { results, isLoading, total, page, setPage } = useGetQuery({
      endpoint: endpoint ?? "",
      params,
   });

   const handleDelete = useDeleteMutation({
      url: endpoint ?? "",
      refetchQuery: [[endpoint]],
   });

   const content = (
      <>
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
         />
      </>
   );

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Daftar {title}</CardTitle>
               <CardDescription>Menampilkan daftar seluruh {title?.toLowerCase()} yang tersedia pada sistem.</CardDescription>
               <CardAction>{cardAction}</CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
               {section ? (
                  <DetailSection icon={section.icon} title={section.title} description={section.description}>
                     {content}
                  </DetailSection>
               ) : (
                  content
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
