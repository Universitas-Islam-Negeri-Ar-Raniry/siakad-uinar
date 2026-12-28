import type { ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";

type HeaderLike<TRow, TValue> = ColumnDef<TRow, TValue>["header"] | ReactNode;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type FlexibleColumnDef<TRow, TValue> = DistributiveOmit<ColumnDef<TRow, TValue>, "header" | "columns"> & {
   header?: HeaderLike<TRow, TValue>;
   columns?: Array<FlexibleColumnDef<TRow, TValue>>;
};

const normalizeHeader = <TRow, TValue>(header: HeaderLike<TRow, TValue> | undefined): ColumnDef<TRow, TValue>["header"] => {
   if (typeof header === "function" || typeof header === "string" || header == null) {
      return header as ColumnDef<TRow, TValue>["header"];
   }

   return (() => header) as ColumnDef<TRow, TValue>["header"];
};

const normalizeColumn = <TRow, TValue>(column: FlexibleColumnDef<TRow, TValue>): ColumnDef<TRow, TValue> => {
   const normalized = {
      ...column,
      header: normalizeHeader(column.header),
   } as FlexibleColumnDef<TRow, TValue>;

   if (column.columns) {
      normalized.columns = normalizeColumns(column.columns) as Array<FlexibleColumnDef<TRow, TValue>>;
   }

   return normalized as ColumnDef<TRow, TValue>;
};

const normalizeColumns = <TRow, TValue>(columns: Array<FlexibleColumnDef<TRow, TValue>>): Array<ColumnDef<TRow, TValue>> =>
   columns.map((column) => normalizeColumn(column));

export const defineColumns =
   <TRow>() =>
   <TValue = unknown>(columns: Array<FlexibleColumnDef<TRow, TValue>>) =>
      normalizeColumns(columns);
