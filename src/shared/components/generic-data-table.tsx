"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Skeleton } from "@/shared/components/ui/skeleton";
import type { PaginationLink } from "@/shared/lib/api/types";
import {
  getPaginationLinkKey,
  getPaginationTargetPage,
  normalizePaginationLabel,
} from "@/shared/lib/pagination";
import { cn } from "@/shared/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
} from "lucide-react";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  searchPlaceholder?: string;
  searchColumn?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  // Paginación del servidor (manual)
  pageCount?: number;
  currentPage?: number;
  paginationLinks?: PaginationLink[];
  onPageChange?: (page: number) => void;
  // Slot para acciones en el header (ej: botón "Nuevo")
  headerActions?: React.ReactNode;
}

// ─── Skeleton de tabla ────────────────────────────────────────────────────────

function TableSkeleton({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: columns }).map((_, j) => (
            <TableCell key={j}>
              <Skeleton className="h-4 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export function GenericDataTable<TData, TValue>({
  columns,
  data,
  isLoading = false,
  searchPlaceholder = "Buscar...",
  searchColumn,
  searchValue,
  onSearchChange,
  pageCount,
  currentPage,
  paginationLinks,
  onPageChange,
  headerActions,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [globalFilter, setGlobalFilter] = React.useState("");

  const isServerPagination = pageCount !== undefined && onPageChange !== undefined;
  const hasLaravelPagination = isServerPagination && (paginationLinks?.length ?? 0) > 0;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: isServerPagination ? undefined : getFilteredRowModel(),
    getPaginationRowModel: isServerPagination ? undefined : getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    manualPagination: isServerPagination,
    pageCount: isServerPagination ? pageCount : undefined,
  });

  const resolvedSearchValue = searchValue ?? (
    searchColumn
      ? ((table.getColumn(searchColumn)?.getFilterValue() as string) ?? "")
      : globalFilter
  );

  function handleSearchChange(nextValue: string) {
    if (onSearchChange) {
      onSearchChange(nextValue);
      return;
    }

    if (searchColumn) {
      table.getColumn(searchColumn)?.setFilterValue(nextValue);
      return;
    }

    setGlobalFilter(nextValue);
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Header: búsqueda + acciones */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={resolvedSearchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-lg border border-border/60 bg-card shadow-sm">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const metaClassName = (header.column.columnDef.meta as { className?: string })?.className;
                  return (
                    <TableHead key={header.id} className={metaClassName}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={columns.length} />
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => {
                    const metaClassName = (cell.column.columnDef.meta as { className?: string })?.className;
                    return (
                      <TableCell key={cell.id} className={metaClassName}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  No se encontraron resultados.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Paginación */}
      <div className="flex items-center justify-between px-1 sm:px-2">
        <p className="text-xs sm:text-sm text-muted-foreground">
          {isServerPagination
            ? `Página ${currentPage ?? 1} de ${pageCount}`
            : `${table.getFilteredRowModel().rows.length} resultado(s)`}
        </p>
        <div className="flex flex-wrap items-center justify-end gap-1">
          {hasLaravelPagination ? (
            paginationLinks?.map((link, index) => {
              const label = normalizePaginationLabel(link.label);
              const targetPage = getPaginationTargetPage(link);
              const isEllipsis = label === "…";

              return (
                <Button
                  key={getPaginationLinkKey(link, index)}
                  variant={link.active ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "min-w-8 px-2 sm:px-3",
                    link.active && "bg-petroleo text-white hover:bg-petroleo/90",
                  )}
                  onClick={() => {
                    if (targetPage) {
                      onPageChange?.(targetPage);
                    }
                  }}
                  disabled={isEllipsis || targetPage === null || link.active}
                  aria-current={link.active ? "page" : undefined}
                >
                  {label}
                </Button>
              );
            })
          ) : (
            <>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  isServerPagination
                    ? onPageChange?.(1)
                    : table.setPageIndex(0)
                }
                disabled={
                  isServerPagination
                    ? (currentPage ?? 1) <= 1
                    : !table.getCanPreviousPage()
                }
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  isServerPagination
                    ? onPageChange?.((currentPage ?? 1) - 1)
                    : table.previousPage()
                }
                disabled={
                  isServerPagination
                    ? (currentPage ?? 1) <= 1
                    : !table.getCanPreviousPage()
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  isServerPagination
                    ? onPageChange?.((currentPage ?? 1) + 1)
                    : table.nextPage()
                }
                disabled={
                  isServerPagination
                    ? (currentPage ?? 1) >= (pageCount ?? 1)
                    : !table.getCanNextPage()
                }
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() =>
                  isServerPagination
                    ? onPageChange?.(pageCount ?? 1)
                    : table.setPageIndex(table.getPageCount() - 1)
                }
                disabled={
                  isServerPagination
                    ? (currentPage ?? 1) >= (pageCount ?? 1)
                    : !table.getCanNextPage()
                }
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
