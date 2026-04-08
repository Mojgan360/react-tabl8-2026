import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type PaginationState,
  type SortingFn,
  type SortingState,
  type VisibilityState,
  useReactTable,
} from "@tanstack/react-table";
import { ThreeDotsVertical, XCircleFill } from "react-bootstrap-icons";
import { Button as StoryButton } from "../stories/Button";
import "../App.css";

type DateRangeFilterValue = {
  from?: string;
  to?: string;
};

type FilterOptionsMeta = {
  canFilter?: boolean;
  dataType?: "string" | "number" | "select" | "date-range";
  label?: string;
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
  getRowActions?: (row: TData) => Array<{
    id: string;
    label: string;
    onClick: (row: TData) => void;
    icon?: ReactNode;
    variant?: "default" | "danger";
    disabled?: boolean;
  }>;
};

const toSearchableString = (value: unknown): string => {
  if (value == null) return "";
  if (Array.isArray(value)) {
    return value.map((item) => toSearchableString(item)).join(" ");
  }
  return String(value);
};

const includesStringFilter: FilterFn<any> = (row, columnId, filterValue) => {
  const query = String(filterValue ?? "")
    .trim()
    .toLowerCase();

  if (!query) {
    return true;
  }

  const cellValue = toSearchableString(row.getValue(columnId)).toLowerCase();
  return cellValue.includes(query);
};

const equalsFilter: FilterFn<any> = (row, columnId, filterValue) => {
  const cellValue = toSearchableString(row.getValue(columnId));

  if (Array.isArray(filterValue)) {
    const selectedValues = filterValue
      .map((value) => String(value).trim())
      .filter((value) => value.length > 0);

    if (selectedValues.length === 0) {
      return true;
    }

    return selectedValues.includes(cellValue);
  }

  const selectedValue = String(filterValue ?? "").trim();
  if (!selectedValue) {
    return true;
  }

  return cellValue === selectedValue;
};

const dateRangeFilter: FilterFn<any> = (row, columnId, filterValue) => {
  const value = (filterValue ?? {}) as DateRangeFilterValue;
  const cellRawValue = row.getValue(columnId);

  if (!value.from && !value.to) {
    return true;
  }

  const cellDate = new Date(String(cellRawValue));
  if (Number.isNaN(cellDate.getTime())) {
    return false;
  }

  const cellTime = new Date(cellDate.toDateString()).getTime();
  const fromTime = value.from
    ? new Date(new Date(value.from).toDateString()).getTime()
    : undefined;
  const toTime = value.to
    ? new Date(new Date(value.to).toDateString()).getTime()
    : undefined;

  if (fromTime != null && cellTime < fromTime) {
    return false;
  }

  if (toTime != null && cellTime > toTime) {
    return false;
  }

  return true;
};

const getFilterFn = (
  filterOptions?: FilterOptionsMeta,
): FilterFn<any> | undefined => {
  switch (filterOptions?.dataType) {
    case "date-range":
      return dateRangeFilter;
    case "number":
    case "select":
      return equalsFilter;
    case "string":
    default:
      return includesStringFilter;
  }
};

const numberSorting: SortingFn<any> = (rowA, rowB, columnId) => {
  const a = Number(rowA.getValue(columnId));
  const b = Number(rowB.getValue(columnId));

  if (Number.isNaN(a) && Number.isNaN(b)) return 0;
  if (Number.isNaN(a)) return -1;
  if (Number.isNaN(b)) return 1;
  return a - b;
};

const dateSorting: SortingFn<any> = (rowA, rowB, columnId) => {
  const a = new Date(String(rowA.getValue(columnId))).getTime();
  const b = new Date(String(rowB.getValue(columnId))).getTime();

  if (Number.isNaN(a) && Number.isNaN(b)) return 0;
  if (Number.isNaN(a)) return -1;
  if (Number.isNaN(b)) return 1;
  return a - b;
};

const getSortingFn = (
  filterOptions?: FilterOptionsMeta,
): SortingFn<any> | undefined => {
  switch (filterOptions?.dataType) {
    case "number":
      return numberSorting;
    case "date-range":
      return dateSorting;
    default:
      return undefined;
  }
};

function DataTable<TData extends object>({
  data,
  columns,
  title = "Data Table",
  headerLeftSlot,
  headerRightSlot,
  searchPlaceholder = "Search...",
  enableGlobalSearch = true,
  showColumnFilters = true,
  filterColumns,
  pageSizeOptions = [10, 20, 50],
  showColumnVisibilityToggle = true,
  columnVisibilityStorageKey,
  getRowActions,
}: DataTableProps<TData>) {
  const tableRef = useRef<HTMLDivElement | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showColumnPanel, setShowColumnPanel] = useState(false);
  const [openRowActionMenuId, setOpenRowActionMenuId] = useState<string | null>(
    null,
  );
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: pageSizeOptions[0] ?? 10,
  });
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => {
      if (!columnVisibilityStorageKey) {
        return {};
      }

      try {
        const raw = localStorage.getItem(columnVisibilityStorageKey);
        if (!raw) {
          return {};
        }

        return JSON.parse(raw) as VisibilityState;
      } catch {
        return {};
      }
    },
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!tableRef.current) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (!tableRef.current.contains(target)) {
        setOpenRowActionMenuId(null);
        setShowColumnPanel(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedColumns = useMemo(
    () =>
      columns.map((column) => {
        const extendedColumn = column as ColumnDef<TData, unknown> & {
          filterOptions?: FilterOptionsMeta;
          meta?: Record<string, unknown> & {
            filterOptions?: FilterOptionsMeta;
          };
        };

        const normalizedFilterOptions =
          extendedColumn.filterOptions ??
          (
            extendedColumn.meta as
              | { filterOptions?: FilterOptionsMeta }
              | undefined
          )?.filterOptions;
        const resolvedSortingFn = getSortingFn(normalizedFilterOptions);

        const rawId =
          "id" in extendedColumn && typeof extendedColumn.id === "string"
            ? extendedColumn.id
            : "accessorKey" in extendedColumn &&
                typeof extendedColumn.accessorKey === "string"
              ? extendedColumn.accessorKey
              : undefined;

        const canSortByDefault = !["expander", "context-menu"].includes(
          rawId ?? "",
        );

        if (!normalizedFilterOptions) {
          return {
            ...extendedColumn,
            enableSorting: extendedColumn.enableSorting ?? canSortByDefault,
          } as ColumnDef<TData, unknown>;
        }

        return {
          ...extendedColumn,
          enableSorting: extendedColumn.enableSorting ?? canSortByDefault,
          enableColumnFilter:
            normalizedFilterOptions.canFilter ??
            extendedColumn.enableColumnFilter,
          filterFn: getFilterFn(normalizedFilterOptions),
          ...(resolvedSortingFn ? { sortingFn: resolvedSortingFn } : {}),
          meta: {
            ...(extendedColumn.meta ?? {}),
            filterOptions: normalizedFilterOptions,
          },
        } as ColumnDef<TData, unknown>;
      }),
    [columns],
  );

  const table = useReactTable({
    data,
    columns: normalizedColumns,
    state: {
      sorting,
      globalFilter,
      columnFilters,
      pagination,
      columnVisibility,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const allLeafColumns = table
    .getAllLeafColumns()
    .filter((column) => !["expander", "context-menu"].includes(column.id));

  const allColumnsVisible = allLeafColumns.every((column) =>
    column.getIsVisible(),
  );

  const toggleAllColumns = (visible: boolean) => {
    const next: VisibilityState = {};
    allLeafColumns.forEach((column) => {
      next[column.id] = visible;
    });
    setColumnVisibility(next);
  };

  const persistColumnVisibility = (nextState: VisibilityState) => {
    if (!columnVisibilityStorageKey) {
      return;
    }

    try {
      localStorage.setItem(
        columnVisibilityStorageKey,
        JSON.stringify(nextState),
      );
    } catch {
      // ignore local storage errors
    }
  };

  const getFilterOptionsMeta = (
    column: Column<TData, unknown>,
  ): FilterOptionsMeta | undefined => {
    const meta = column.columnDef.meta as
      | { filterOptions?: FilterOptionsMeta }
      | undefined;

    return meta?.filterOptions;
  };

  const allFilterableColumns = table
    .getAllLeafColumns()
    .filter(
      (column) =>
        column.getCanFilter() &&
        getFilterOptionsMeta(column)?.canFilter !== false &&
        !["expander", "context-menu"].includes(column.id),
    );

  const activeFilterColumns =
    filterColumns == null
      ? allFilterableColumns
      : allFilterableColumns.filter((column) =>
          filterColumns.includes(column.id),
        );

  const getColumnLabel = (column: Column<TData, unknown>) => {
    const filterLabel = getFilterOptionsMeta(column)?.label;
    if (filterLabel) {
      return filterLabel;
    }

    const header = column.columnDef.header;
    return typeof header === "string" ? header : column.id;
  };

  const clearFilters = () => {
    setGlobalFilter("");
    setColumnFilters([]);
  };

  const clearGlobalSearch = () => {
    setGlobalFilter("");
  };

  const handleColumnVisibilityChange = (columnId: string, visible: boolean) => {
    const nextState: VisibilityState = {
      ...columnVisibility,
      [columnId]: visible,
    };
    setColumnVisibility(nextState);
    persistColumnVisibility(nextState);
  };

  const handleToggleAllColumns = (visible: boolean) => {
    toggleAllColumns(visible);

    const nextState: VisibilityState = {};
    allLeafColumns.forEach((column) => {
      nextState[column.id] = visible;
    });
    persistColumnVisibility(nextState);
  };

  const renderColumnFilter = (column: Column<TData, unknown>) => {
    const filterMeta = getFilterOptionsMeta(column);
    const dataType = filterMeta?.dataType ?? "string";

    if (dataType === "date-range") {
      const value = (column.getFilterValue() ?? {}) as DateRangeFilterValue;

      return (
        <div className="date-range-filter">
          <input
            type="date"
            value={value.from ?? ""}
            onChange={(event) =>
              column.setFilterValue({
                ...value,
                from: event.target.value || undefined,
              })
            }
          />
          <input
            type="date"
            value={value.to ?? ""}
            onChange={(event) =>
              column.setFilterValue({
                ...value,
                to: event.target.value || undefined,
              })
            }
          />
        </div>
      );
    }

    if (dataType === "string") {
      return (
        <input
          type="text"
          value={String(column.getFilterValue() ?? "")}
          placeholder={`Filtrera ${getColumnLabel(column).toLowerCase()}`}
          onChange={(event) =>
            column.setFilterValue(event.target.value || undefined)
          }
        />
      );
    }

    if (dataType === "select") {
      const options = Array.from(column.getFacetedUniqueValues().keys())
        .map((value) => String(value))
        .filter((value) => value.trim().length > 0)
        .sort((a, b) => a.localeCompare(b, "sv", { sensitivity: "base" }));

      const selectedValue = String(column.getFilterValue() ?? "");

      return (
        <select
          value={selectedValue}
          onChange={(event) =>
            column.setFilterValue(event.target.value || undefined)
          }
        >
          <option value="">Alla</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      );
    }

    if (dataType === "number") {
      return (
        <input
          type="number"
          value={String(column.getFilterValue() ?? "")}
          placeholder={`Filtrera ${getColumnLabel(column).toLowerCase()}`}
          onChange={(event) =>
            column.setFilterValue(event.target.value || undefined)
          }
        />
      );
    }

    const options = Array.from(column.getFacetedUniqueValues().keys())
      .map((value) => String(value))
      .filter((value) => value.trim().length > 0)
      .sort((a, b) => a.localeCompare(b, "sv", { sensitivity: "base" }));

    const rawFilterValue = column.getFilterValue();
    const selectedValues: string[] = Array.isArray(rawFilterValue)
      ? rawFilterValue.map((value: unknown) => String(value))
      : [];

    const toggleValue = (option: string) => {
      const nextValues = selectedValues.includes(option)
        ? selectedValues.filter((value: string) => value !== option)
        : [...selectedValues, option];

      column.setFilterValue(nextValues.length > 0 ? nextValues : undefined);
    };

    return (
      <div className="multi-select-filter">
        <div className="multi-select-title">
          {selectedValues.length > 0
            ? `${selectedValues.length} valda`
            : "Alla"}
        </div>

        <div className="multi-select-options">
          {options.map((option) => (
            <label key={option}>
              <input
                type="checkbox"
                checked={selectedValues.includes(option)}
                onChange={() => toggleValue(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </div>
    );
  };

  return (
    <main className="page data-table-page" ref={tableRef}>
      <section className="card data-table-card">
        <div className="header-row">
          <div className="table-header-left">
            {headerLeftSlot}
            <h1>{title}</h1>

            <div className="search-row">
              {enableGlobalSearch && (
                <label className="search-control" htmlFor="global-search">
                  <span className="search-label">Global search</span>
                  <div className="search-input-wrap">
                    <input
                      id="global-search"
                      type="text"
                      className="search search-underlined"
                      placeholder={searchPlaceholder}
                      value={globalFilter}
                      onChange={(event) => setGlobalFilter(event.target.value)}
                    />
                    {globalFilter.trim().length > 0 && (
                      <button
                        type="button"
                        className="search-clear"
                        aria-label="Rensa sokning"
                        onClick={clearGlobalSearch}
                      >
                        <XCircleFill aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </label>
              )}
            </div>

            {showColumnFilters && activeFilterColumns.length > 0 && (
              <div className="filter-toggle-actions">
                <StoryButton
                  size="small"
                  primaryVariant="tertiary"
                  onClick={() => setShowFilterPanel((current) => !current)}
                  label={showFilterPanel ? "Dölj filter" : "Filter"}
                />

                {showFilterPanel && (
                  <StoryButton
                    size="small"
                    primaryVariant="pink"
                    onClick={clearFilters}
                    label="Rensa filter"
                  />
                )}
              </div>
            )}
          </div>

          <div className="table-header-actions">
            {headerRightSlot}

            {showColumnVisibilityToggle && (
              <div className="column-toggle-wrapper">
                <button
                  type="button"
                  className="action-button ghost"
                  onClick={() => setShowColumnPanel((current) => !current)}
                >
                  {showColumnPanel ? "Dolj kolumner" : "Visa kolumner"}
                </button>

                {showColumnPanel && (
                  <div className="column-toggle-panel">
                    <label>
                      <input
                        type="checkbox"
                        checked={allColumnsVisible}
                        onChange={(event) =>
                          handleToggleAllColumns(event.target.checked)
                        }
                      />
                      <span>
                        {allColumnsVisible ? "Dolj alla" : "Visa alla"}
                      </span>
                    </label>

                    <hr />

                    {allLeafColumns.map((column) => (
                      <label key={column.id}>
                        <input
                          type="checkbox"
                          checked={column.getIsVisible()}
                          onChange={(event) =>
                            handleColumnVisibilityChange(
                              column.id,
                              event.target.checked,
                            )
                          }
                        />
                        <span>{getColumnLabel(column)}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {showColumnFilters &&
          showFilterPanel &&
          activeFilterColumns.length > 0 && (
            <div className="column-filter-bar">
              {activeFilterColumns.map((column) => (
                <label key={column.id} className="column-filter-item">
                  <span>{getColumnLabel(column)}</span>
                  {renderColumnFilter(column)}
                </label>
              ))}
            </div>
          )}

        <div className="table-wrap">
          <table>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {getRowActions && (
                    <th className="kebab-cell" aria-label="Radmeny" />
                  )}
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();

                    return (
                      <th key={header.id}>
                        {header.isPlaceholder ? null : (
                          <button
                            className={`th-button ${canSort ? "sortable" : ""}`}
                            onClick={header.column.getToggleSortingHandler()}
                            type="button"
                            disabled={!canSort}
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {canSort && (
                              <span
                                className="sort-indicator"
                                aria-hidden="true"
                              >
                                {sorted === "asc"
                                  ? "▲"
                                  : sorted === "desc"
                                    ? "▼"
                                    : "↕"}
                              </span>
                            )}
                          </button>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>

            <tbody>
              {table.getRowModel().rows.map((row) => {
                const rowActions = getRowActions
                  ? getRowActions(row.original)
                  : [];

                return (
                  <tr
                    key={row.id}
                    className={
                      openRowActionMenuId === row.id
                        ? "open-row-actions"
                        : undefined
                    }
                  >
                    {getRowActions && (
                      <td className="kebab-cell">
                        <div className="row-kebab-wrapper">
                          <button
                            type="button"
                            className="row-kebab-button"
                            onClick={() =>
                              setOpenRowActionMenuId((current) =>
                                current === row.id ? null : row.id,
                              )
                            }
                            aria-label="Oppna radmeny"
                            aria-expanded={openRowActionMenuId === row.id}
                          >
                            <ThreeDotsVertical aria-hidden="true" />
                          </button>

                          {openRowActionMenuId === row.id &&
                            rowActions.length > 0 && (
                              <div className="row-kebab-menu">
                                {rowActions.map((action) => (
                                  <button
                                    key={action.id}
                                    type="button"
                                    className={`row-kebab-item ${
                                      action.variant === "danger"
                                        ? "danger"
                                        : ""
                                    }`}
                                    onClick={() => {
                                      action.onClick(row.original);
                                      setOpenRowActionMenuId(null);
                                    }}
                                    disabled={action.disabled}
                                  >
                                    {action.icon && (
                                      <span
                                        className="row-kebab-item-icon"
                                        aria-hidden="true"
                                      >
                                        {action.icon}
                                      </span>
                                    )}
                                    {action.label}
                                  </button>
                                ))}
                              </div>
                            )}
                        </div>
                      </td>
                    )}

                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}

              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td
                    colSpan={
                      table.getAllLeafColumns().length + (getRowActions ? 1 : 0)
                    }
                  >
                    Ingen data matchar dina filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-pagination">
          <button
            type="button"
            className="action-button ghost"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Forra
          </button>

          <span>
            Sida {table.getState().pagination.pageIndex + 1} av{" "}
            {table.getPageCount() || 1}
          </span>

          <button
            type="button"
            className="action-button ghost"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Nasta
          </button>

          <select
            value={table.getState().pagination.pageSize}
            onChange={(event) => table.setPageSize(Number(event.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size} / sida
              </option>
            ))}
          </select>
        </div>
      </section>
    </main>
  );
}

export default DataTable;
