"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";
import { handleActionError } from "@/shared/lib/forms";

import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getInvoiceColumns } from "@/features/admin/finance/invoices/components/invoices-table";
import {
  useInvoicesList,
  useDeleteInvoice,
} from "@/shared/hooks/use-invoices";
import type { ApiInvoice } from "@/shared/lib/api/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";

export default function AdminInvoicesPage() {
  const router = useRouter();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<ApiInvoice | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useInvoicesList({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const deleteMutation = useDeleteInvoice();

  const invoices = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;
  const pageCount = Array.isArray(data) ? 1 : data?.last_page ?? 1;
  const paginationLinks = Array.isArray(data) ? undefined : data?.links;
  const paidCount = invoices.filter((invoice) => invoice.status === "Pagada").length;
  const pendingCount = invoices.filter((invoice) => invoice.status === "Pendiente").length;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const columns = React.useMemo(
    () =>
      getInvoiceColumns({
        onView: (invoice) => {
          router.push(`/admin/finance/invoices/${invoice.id}`);
        },
        onDelete: (invoice) => setDeleteTarget(invoice),
      }),
    [router],
  );

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Factura eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar la factura");
      },
    });
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Facturas
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Gestión de facturas emitidas
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pagadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{paidCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
          </CardContent>
        </Card>
      </div>

      <GenericDataTable
        columns={columns}
        data={invoices}
        isLoading={isLoading}
        searchPlaceholder="Buscar factura..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={paginationLinks}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => router.push("/admin/finance/invoices/new")}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Factura
          </Button>
        }
      />

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Factura</DialogTitle>
            <DialogDescription>
              ¿Está seguro de eliminar la factura <strong>{deleteTarget?.number ?? "sin correlativo"}</strong>? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Eliminando..." : "Eliminar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
