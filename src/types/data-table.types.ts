import type { ReactNode } from "react";
import type { ColumnDef } from "@tanstack/react-table";

export type DateRangeFilterValue = {
  from?: string;
  to?: string;
};

export type FilterOptionsMeta = {
  canFilter?: boolean;
  dataType?: "string" | "number" | "select" | "date-range";
  label?: string;
};

export type RowAction<TData extends object> = {
  id: string;
  label: string;
  onClick: (row: TData) => void;
  icon?: ReactNode;
  variant?: "default" | "danger";
  disabled?: boolean;
};

export type DataTableProps<TData extends object> = {
  data: TData[];
  columns: ColumnDef<TData, unknown>[];
  title?: string;
  headerLeftSlot?: ReactNode;
  headerRightSlot?: ReactNode;
  searchPlaceholder?: string;
  enableGlobalSearch?: boolean;
  showColumnFilters?: boolean;
  filterColumns?: string[];
  pageSizeOptions?: number[];
  showColumnVisibilityToggle?: boolean;
  columnVisibilityStorageKey?: string;
  getRowActions?: (row: TData) => RowAction<TData>[];
};
