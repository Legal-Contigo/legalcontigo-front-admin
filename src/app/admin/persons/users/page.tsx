"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, UserCog } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { GenericDataTable } from "@/shared/components/generic-data-table";
import { useDebouncedValue } from "@/shared/hooks/use-debounced-value";
import { handleFormSubmitError, handleActionError } from "@/shared/lib/forms";
import type { UseFormReturn } from "react-hook-form";
import type { EditUserFormValues } from "@/features/admin/users/components/edit-user-dialog";
import { getUserColumns, EditUserDialog } from "@/features/admin/users/components";
import {
  useUsers,
  useUpdateUser,
  useDeleteUser,
} from "@/shared/hooks/use-users";
import type { ApiAdminUser, UpdateUserRequest } from "@/shared/lib/api/types";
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

export default function AdminUsersPage() {
  const router = useRouter();
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [editTarget, setEditTarget] = React.useState<ApiAdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ApiAdminUser | null>(
    null,
  );
  const debouncedSearch = useDebouncedValue(search, 300);

  const { data, isLoading } = useUsers({
    page,
    per_page: 15,
    search: debouncedSearch.trim() || undefined,
  });
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  const users = React.useMemo(() => data?.data ?? [], [data?.data]);
  const pageCount = data?.last_page ?? 1;
  const total = data?.total ?? 0;

  function handleSearchChange(val: string) {
    setSearch(val);
    setPage(1);
  }

  const columns = React.useMemo(
    () =>
      getUserColumns({
        onEdit: (user) => setEditTarget(user),
        onDelete: (user) => setDeleteTarget(user),
      }),
    [],
  );

  async function handleEditSubmit(
    payload: UpdateUserRequest,
    form: UseFormReturn<EditUserFormValues>,
  ) {
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({ id: editTarget.id, data: payload });
      toast.success("Usuario actualizado exitosamente");
      setEditTarget(null);
    } catch (error) {
      handleFormSubmitError(error, form, {
        defaultMessage: "Error al actualizar el usuario",
      });
    }
  }

  function handleDelete() {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success("Usuario eliminado exitosamente");
        setDeleteTarget(null);
      },
      onError: (error) => {
        handleActionError(error, "Error al eliminar el usuario");
      },
    });
  }

  const activeCounts = React.useMemo(() => {
    let active = 0;
    let inactive = 0;
    for (const user of users) {
      const isActive = user.is_active === true || user.is_active === "1" || (user.is_active as unknown) === 1;
      if (isActive) active++;
      else inactive++;
    }
    return { active, inactive };
  }, [users]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-petroleo/10">
          <UserCog className="h-4 w-4 sm:h-5 sm:w-5 text-petroleo" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-petroleo">
            Usuarios del Sistema
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground truncate">
            Gestión de usuarios de la plataforma
          </p>
        </div>
      </div>

      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Usuarios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeCounts.active}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactivos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {activeCounts.inactive}
            </div>
          </CardContent>
        </Card>
      </div>

      <GenericDataTable
        columns={columns}
        data={users}
        isLoading={isLoading}
        searchPlaceholder="Buscar usuario..."
        searchValue={search}
        onSearchChange={handleSearchChange}
        pageCount={pageCount}
        currentPage={page}
        paginationLinks={data?.links}
        onPageChange={setPage}
        headerActions={
          <Button
            onClick={() => router.push("/admin/persons/users/new")}
            className="bg-petroleo hover:bg-petroleo/90"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Usuario
          </Button>
        }
      />

      <EditUserDialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
        user={editTarget}
        onSubmit={handleEditSubmit}
        isLoading={updateMutation.isPending}
      />

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar usuario?</DialogTitle>
            <DialogDescription>
              Esta acción es irreversible. Se eliminará al usuario{" "}
              <strong>
                {deleteTarget?.name} {deleteTarget?.last_name}
              </strong>{" "}
              del sistema.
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
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}