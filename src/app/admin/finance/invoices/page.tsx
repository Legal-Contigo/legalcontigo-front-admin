"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileText, Plus } from "lucide-react";
import { toast } from "sonner";

import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getInvoiceColumns } from "@/features/admin/finance/invoices/components/invoices-table";
import { CreateInvoiceDialog } from "@/features/admin/finance/invoices/components/create-invoice-dialog";
import {
  useInvoicesList,
  useCreateInvoice,
  useDeleteInvoice,
} from "@/shared/hooks/use-invoices";
import { useClients } from "@/shared/hooks/use-clients";
import { useAccountsList } from "@/shared/hooks/use-accounts";
import type { ApiInvoice, CreateInvoiceRequest } from "@/shared/lib/api/types";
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
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiInvoice | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useInvoicesList({
    search: debouncedSearch.trim() || undefined,
  });
  const createMutation = useCreateInvoice();
  const deleteMutation = useDeleteInvoice();

  const { data: clientsData } = useClients();
  const { data: accountsData } = useAccountsList();

  const invoices = Array.isArray(data) ? data : data?.data ?? [];
  const total = Array.isArray(data) ? data.length : data?.total ?? 0;
  const paidCount = invoices.filter((i) => i.is_paid).length;
  const pendingCount = total - paidCount;

  const clients = React.useMemo(() => {
    const raw = Array.isArray(clientsData) ? clientsData : clientsData?.data ?? [];
    return raw.map((c) => ({
      id: c.id,
      name: c.name ?? `${c.first_name ?? ""} ${c.last_name ?? ""}`.trim(),
    }));
  }, [clientsData]);

  const accounts = React.useMemo(() => {
    const raw = Array.isArray(accountsData) ? accountsData : accountsData?.data ?? [];
    return raw.map((a) => ({ id: a.id, name: a.name, nro_account: a.nro_account }));
  }, [accountsData]);

  // Payment methods fallback — backend is broken, use static list
  const paymentMethods = React.useMemo(() => [
    { id: 1, name: "PAGOMOVIL", has_igtf: false },
    { id: 2, name: "TRANSFERENCIA", has_igtf: false },
    { id: 3, name: "ZELLE", has_igtf: true },
    { id: 4, name: "EFECTIVO", has_igtf: false },
  ], []);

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

  function handleCreate(values: CreateInvoiceRequest) {
    createMutation.mutate(values, {
      onSuccess: () => {
        toast.success("Factura creada exitosamente");
        setCreateOpen(false);
      },
      onError: (error) => {
        toast.error(error instanceof Error ? error.message : "Error al crear la factura");
      },
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Factura eliminada exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar la factura");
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
        headerActions={
          <Button
            onClick={() => setCreateOpen(true)}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nueva Factura
          </Button>
        }
      />

      <CreateInvoiceDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        isLoading={createMutation.isPending}
        clients={clients}
        accounts={accounts}
        paymentMethods={paymentMethods}
      />

      {/* Delete confirmation */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar Factura</DialogTitle>
            <DialogDescription>
              ¿Está seguro de eliminar la factura <strong>{deleteTarget?.number}</strong>? Esta acción no se puede deshacer.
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
