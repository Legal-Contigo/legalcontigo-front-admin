"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Receipt } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { getPaymentColumns } from "@/features/admin/finance/payments/components/payments-table";
import { CreatePaymentDialog } from "@/features/admin/finance/payments/components/create-payment-dialog";
import {
  usePaymentsList,
  useUpdatePayment,
  useDeletePayment,
  useValidatePayment,
} from "@/shared/hooks/use-payment-records";
import type {
  ApiPayment,
  CreatePaymentRequest,
  ValidatePaymentStatus,
} from "@/shared/lib/api/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export default function AdminPaymentsPage() {
  const router = useRouter();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ApiPayment | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiPayment | null>(null);
  const [validationTarget, setValidationTarget] = React.useState<{
    payment: ApiPayment;
    status: ValidatePaymentStatus;
  } | null>(null);
  const [validatingPaymentId, setValidatingPaymentId] = React.useState<number | null>(null);
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = usePaymentsList({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const updateMutation = useUpdatePayment();
  const deleteMutation = useDeletePayment();
  const validateMutation = useValidatePayment();

  const payments = Array.isArray(data) ? data : data?.data ?? [];
  const pageCount = Array.isArray(data) ? 1 : data?.last_page ?? 1;
  const paginationLinks = Array.isArray(data) ? undefined : data?.links;

  React.useEffect(() => {
    setPage(1);
  }, [search]);

  const handleValidate = React.useCallback(
    async (payment: ApiPayment, status: ValidatePaymentStatus) => {
      setValidatingPaymentId(payment.id);

      try {
        const response = await validateMutation.mutateAsync({ id: payment.id, status });
        toast.success(
          response.message ??
            (status === 3
              ? "Documento aceptado correctamente"
              : "Documento rechazado correctamente"),
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : status === 3
              ? "No se pudo aceptar el documento del pago"
              : "No se pudo rechazar el documento del pago",
        );
      } finally {
        setValidatingPaymentId((currentId) =>
          currentId === payment.id ? null : currentId,
        );
      }
    },
    [validateMutation],
  );

  const columns = React.useMemo(
    () =>
      getPaymentColumns({
        onApprove: (payment) => {
          setValidationTarget({ payment, status: 3 });
        },
        onReject: (payment) => {
          setValidationTarget({ payment, status: 2 });
        },
        onEdit: (payment) => {
          setEditTarget(payment);
          setCreateOpen(true);
        },
        onDelete: (payment) => setDeleteTarget(payment),
        isActionDisabled: (payment) => validatingPaymentId === payment.id,
      }),
    [validatingPaymentId],
  );

  function handleSubmit(values: CreatePaymentRequest) {
    if (!editTarget) return;

    updateMutation.mutate(
      { id: editTarget.id, data: values },
      {
        onSuccess: () => {
          toast.success("Pago actualizado exitosamente");
          setCreateOpen(false);
          setEditTarget(null);
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Error al actualizar el pago",
          );
        },
      },
    );
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Pago eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: () => {
        toast.error("Error al eliminar el pago");
      },
    });
  }

  async function handleConfirmValidation() {
    if (!validationTarget) return;

    await handleValidate(validationTarget.payment, validationTarget.status);
    setValidationTarget(null);
  }

  const validationCopy = validationTarget
    ? validationTarget.status === 3
      ? {
          title: "¿Aceptar documento del pago?",
          description:
            "Se validará la documentación del pago y el registro quedará marcado como pagado.",
          confirmLabel: "Aceptar documento",
          confirmVariant: "default" as const,
          confirmClassName: "bg-petroleo hover:bg-petroleo/90",
        }
      : {
          title: "¿Rechazar documento del pago?",
          description:
            "Se rechazará la documentación enviada para este pago. Podrás volver a revisarlo más adelante si el backend lo permite.",
          confirmLabel: "Rechazar documento",
          confirmVariant: "destructive" as const,
          confirmClassName: undefined,
        }
    : null;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <Receipt className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Pagos
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Registro de pagos del sistema
          </p>
        </div>
      </div>

      <GenericDataTable
        columns={columns}
        data={payments}
        isLoading={isLoading}
        searchPlaceholder="Buscar pago..."
        searchValue={search}
        onSearchChange={setSearch}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={paginationLinks}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => router.push("/admin/finance/payments/new")}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Pago
          </Button>
        }
      />

      <CreatePaymentDialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) setEditTarget(null);
        }}
        onSubmit={handleSubmit}
        isLoading={updateMutation.isPending}
        editData={
          editTarget
            ? {
                id: editTarget.id,
                amount: parseFloat(String(editTarget.amount)),
                reference: editTarget.reference ?? null,
                account_id: null,
                payment_method_id: null,
                dollar: parseFloat(String(editTarget.dollar ?? 0)),
                dollar_date: editTarget.dollar_date ?? "",
                description: editTarget.description ?? null,
              }
            : null
        }
      />

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar pago?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará el pago{" "}
              <strong>{deleteTarget?.code}</strong> del sistema.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!validationTarget}
        onOpenChange={(open) => !open && setValidationTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{validationCopy?.title}</DialogTitle>
            <DialogDescription>
              {validationCopy?.description}{" "}
              <strong>{validationTarget?.payment.code}</strong>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setValidationTarget(null)}
              disabled={validateMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant={validationCopy?.confirmVariant}
              className={validationCopy?.confirmClassName}
              onClick={() => {
                void handleConfirmValidation();
              }}
              disabled={validateMutation.isPending}
            >
              {validationCopy?.confirmLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
