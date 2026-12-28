import React from "react";
import {
   type Cell,
   type ColumnDef,
   flexRender,
   getCoreRowModel,
   getExpandedRowModel,
   getPaginationRowModel,
   useReactTable,
} from "@tanstack/react-table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, FilePlus } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface DataTableProps<TData, TValue> {
   columns: Array<ColumnDef<TData, TValue>>;
   data?: Array<TData>;
   total?: number;
   onPageChange?: (page: number) => void;
   page?: number;
   className?: string;
   stickyHeader?: boolean;
   useTableFooter?: boolean;
   tableFooterNode?: React.ReactNode | ((data: TData[]) => React.ReactNode);
   rowClassName?: (row: TData) => string;
   usePagination?: boolean;
   enableRowSelection?: boolean;
   getRowId?: (row: TData) => string;
   onSelectionChange?: (selectedRowIds: string[]) => void;
   getSubRows?: (row: TData) => TData[] | undefined;
   showTotal?: boolean;
   groupBy?: DataTableGroupBy<TData>;
}

export type DataTableGroupBy<TData> = {
   /** Key grup; baris berurutan dengan key sama masuk satu grup. Data harus sudah terurut per grup. */
   getKey: (row: TData) => string | number | null | undefined;
   /** Isi baris header grup. `rows` = baris grup pada halaman ini. */
   renderHeader: (rows: TData[]) => React.ReactNode;
};

type ColumnMeta = {
   className?: string;
   bodyRowClassName?: string;
   tooltip?: string;
};

const EMPTY_DATA: unknown[] = [];

type DataTableCell = {
   value: React.ReactNode;
   rowSpan?: number;
};

const isDataTableCell = (value: unknown): value is DataTableCell => {
   return typeof value === "object" && value !== null && "value" in value;
};

const getCellClassName = (meta: unknown) => (meta as ColumnMeta | undefined)?.className ?? "";
const getBodyCellClassName = (meta: unknown) => {
   const m = meta as ColumnMeta | undefined;
   return [m?.className, m?.bodyRowClassName].filter(Boolean).join(" ");
};

const getNestedValue = (row: unknown, path: string) => {
   return path.split(".").reduce<unknown>((currentValue, key) => {
      if (currentValue == null || typeof currentValue !== "object") {
         return undefined;
      }

      return (currentValue as Record<string, unknown>)[key];
   }, row);
};

const normalizeColumns = <TData, TValue>(columns: Array<ColumnDef<TData, TValue>>, parentId?: string): Array<ColumnDef<TData, TValue>> => {
   return columns.map((column, index) => {
      const accessorKey = "accessorKey" in column && typeof column.accessorKey === "string" ? column.accessorKey : undefined;
      const header = "header" in column ? column.header : undefined;
      const fallbackId = parentId ? `${parentId}.${index}` : `column_${index}`;

      if ("columns" in column && Array.isArray(column.columns)) {
         const groupId = column.id ?? (typeof header === "string" && header.trim() ? header : undefined) ?? accessorKey ?? fallbackId;

         return {
            ...column,
            id: groupId,
            columns: normalizeColumns(column.columns, groupId),
         };
      }

      if (!accessorKey?.includes(".") || "accessorFn" in column) {
         return {
            ...column,
            id: column.id ?? accessorKey ?? fallbackId,
         };
      }

      return {
         ...column,
         id: column.id ?? accessorKey,
         accessorFn: (row: TData) => getNestedValue(row, accessorKey) ?? "",
      };
   });
};

export function DataTable<TData, TValue>({
   columns,
   data = EMPTY_DATA as TData[],
   total,
   onPageChange,
   page = 0,
   className,
   stickyHeader = false,
   useTableFooter = false,
   tableFooterNode,
   rowClassName,
   usePagination = true,
   enableRowSelection = false,
   getRowId,
   onSelectionChange,
   getSubRows,
   showTotal = true,
   groupBy,
}: Readonly<DataTableProps<TData, TValue>>) {
   "use no memo";

   const normalizedColumns = React.useMemo(() => normalizeColumns(columns), [columns]);

   const [rowSelection, setRowSelection] = React.useState<Record<string, boolean>>({});

   // eslint-disable-next-line react-hooks/incompatible-library
   const table = useReactTable({
      data,
      columns: normalizedColumns,
      pageCount: total ? Math.ceil(total / 25) : undefined,
      manualPagination: true,
      state: {
         pagination: { pageIndex: page, pageSize: 25 },
         ...(enableRowSelection ? { rowSelection } : {}),
         expanded: true,
      },
      onPaginationChange: (updater) => {
         const newPagination = typeof updater === "function" ? updater(table.getState().pagination) : updater;
         if (onPageChange && newPagination.pageIndex !== page) {
            onPageChange(newPagination.pageIndex);
         }
      },
      enableRowSelection,
      getRowId,
      onRowSelectionChange: enableRowSelection
         ? (updater) => {
              const next = typeof updater === "function" ? updater(rowSelection) : updater;
              setRowSelection(next);
              onSelectionChange?.(Object.keys(next).filter((id) => next[id]));
           }
         : undefined,
      getCoreRowModel: getCoreRowModel(),
      getPaginationRowModel: getPaginationRowModel(),
      getExpandedRowModel: getExpandedRowModel(),
      getSubRows,
   });

   const leafColumns = table.getVisibleLeafColumns();
   const leafColumnCount = leafColumns.length || table.getAllLeafColumns().length;

   const rowLoading = (
      <TableRow>
         <TableCell colSpan={leafColumnCount} className="h-24 text-center">
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <FilePlus className="w-6 h-6 text-muted-foreground" />
                  </EmptyMedia>
                  <EmptyTitle>Tidak ada data</EmptyTitle>
                  <EmptyDescription>Data belum tersedia. Silakan lengkapi data terlebih dahulu.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         </TableCell>
      </TableRow>
   );

   const headerGroups = table.getHeaderGroups();
   const maxDepth = headerGroups.length;

   return (
      <div className={cn("w-full overflow-hidden rounded-md border", stickyHeader && "overflow-y-auto max-h-[65vh]", className)}>
         <Table
            className={cn(
               "w-full border-collapse [&_th]:border [&_td]:border",
               stickyHeader && "[&>thead]:sticky [&>thead]:top-0 [&>thead]:z-20 [&>thead]:bg-muted [&>thead]:shadow-sm",
            )}
         >
            <TableHeader>
               {headerGroups.map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                     {headerGroup.headers.map((header) => {
                        const rowSpan = header.subHeaders.length === 0 ? Math.max(1, maxDepth - header.depth) : 1;

                        return (
                           <Tooltip key={header.id}>
                              <TooltipTrigger asChild>
                                 <TableHead
                                    colSpan={header.colSpan}
                                    rowSpan={rowSpan}
                                    className={`whitespace-normal wrap-break-words align-middle h-8 ${getCellClassName(header.column.columnDef.meta)}`}
                                 >
                                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                 </TableHead>
                              </TooltipTrigger>
                              {header.column.columnDef.meta &&
                                 "tooltip" in (header.column.columnDef.meta as ColumnMeta) &&
                                 (header.column.columnDef.meta as ColumnMeta).tooltip && (
                                    <TooltipContent>{(header.column.columnDef.meta as ColumnMeta).tooltip}</TooltipContent>
                                 )}
                           </Tooltip>
                        );
                     })}
                  </TableRow>
               ))}
            </TableHeader>
            <TableBody>
               {table.getRowModel().rows?.length
                  ? table.getRowModel().rows.map((row, index, rows) => {
                       const groupKey = groupBy?.getKey(row.original);
                       const isGroupStart = groupBy && (index === 0 || groupBy.getKey(rows[index - 1].original) !== groupKey);
                       const groupRows: TData[] = [];
                       for (let next = index; isGroupStart && next < rows.length && groupBy.getKey(rows[next].original) === groupKey; next++) {
                          groupRows.push(rows[next].original);
                       }

                       return (
                          <React.Fragment key={row.id}>
                             {isGroupStart && (
                                <TableRow className="bg-muted/50 hover:bg-muted/50">
                                   <TableCell colSpan={leafColumnCount} className="h-10 px-3 py-2">
                                      {groupBy.renderHeader(groupRows)}
                                   </TableCell>
                                </TableRow>
                             )}
                             <TableRow data-state={row.getIsSelected() && "selected"} className={rowClassName?.(row.original)}>
                                {row.getVisibleCells().map((cell: Cell<TData, unknown>) => {
                                   const cellValue = flexRender(cell.column.columnDef.cell, cell.getContext());

                                   if (isDataTableCell(cellValue) && cellValue.rowSpan === 0) {
                                      return null;
                                   }

                                   return (
                                      <TableCell
                                         key={cell.id}
                                         rowSpan={isDataTableCell(cellValue) ? cellValue.rowSpan : undefined}
                                         className={`font-medium h-8 p-2 whitespace-normal wrap-break-words ${getBodyCellClassName(
                                            cell.column.columnDef.meta as ColumnMeta,
                                         )}`}
                                      >
                                         {isDataTableCell(cellValue) ? cellValue.value : cellValue}
                                      </TableCell>
                                   );
                                })}
                             </TableRow>
                          </React.Fragment>
                       );
                    })
                  : rowLoading}
            </TableBody>
            {useTableFooter && <TableFooter>{typeof tableFooterNode === "function" ? tableFooterNode(data) : tableFooterNode}</TableFooter>}
         </Table>
         {showTotal && (
            <div className="flex items-center justify-between px-2 mt-2 mb-2">
               <div className="text-muted-foreground flex-1 text-sm">Total {String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} data</div>
               {total && total > 25 && usePagination && (
                  <div className="flex items-center space-x-6 lg:space-x-8">
                     <div className="flex w-25 items-center justify-center text-xs font-medium">
                        Hal. {String(table.getState().pagination.pageIndex + 1).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} dari{" "}
                        {String(table.getPageCount()).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}
                     </div>
                     <div className="flex items-center space-x-2">
                        <Button
                           size="sm"
                           variant="outline"
                           disabled={!table.getCanPreviousPage()}
                           onClick={(e) => {
                              e.preventDefault();
                              table.setPageIndex(0); // halaman pertama
                           }}
                        >
                           <ChevronsLeft />
                        </Button>
                        <Button
                           size="sm"
                           variant="outline"
                           disabled={!table.getCanPreviousPage()}
                           onClick={(e) => {
                              e.preventDefault();
                              if (table.getCanPreviousPage()) table.previousPage();
                           }}
                        >
                           <ChevronLeft />
                        </Button>
                        <Button
                           size="sm"
                           variant="outline"
                           disabled={!table.getCanNextPage()}
                           onClick={(e) => {
                              e.preventDefault();
                              if (table.getCanNextPage()) table.nextPage();
                           }}
                        >
                           <ChevronRight />
                        </Button>
                        <Button
                           size="sm"
                           variant="outline"
                           disabled={!table.getCanNextPage()}
                           onClick={(e) => {
                              e.preventDefault();
                              table.setPageIndex(table.getPageCount() - 1); // halaman terakhir
                           }}
                        >
                           <ChevronsRight />
                        </Button>
                     </div>
                  </div>
               )}
            </div>
         )}
      </div>
   );
}
