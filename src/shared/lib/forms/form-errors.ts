// ─── Form Error Handling & Integration ───────────────────────────────────────
// Utilidades estandarizadas para mapear errores de API a React Hook Form y toasts

import type { FieldValues, Path, UseFormReturn, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { getErrorMessage, isApiError } from "@/shared/lib/api/errors";

export interface ApplyFormErrorsOptions<TFieldValues extends FieldValues> {
  /** Mapeo personalizado de nombres de campos del backend a nombres de campos del formulario */
  customFieldMap?: Record<string, Path<TFieldValues> | string>;
}

export interface FormErrorResult {
  /** Si se aplicó al menos un error a un campo del formulario */
  hasFieldErrors: boolean;
  /** Campos que recibieron errores */
  mappedFields: string[];
  /** Mensajes de error que no pudieron ser mapeados a campos del formulario */
  unhandledErrors: string[];
  /** Mensaje global si la respuesta contiene un error no asociado a campos */
  globalMessage?: string;
}

/**
 * Normaliza nombres de campo de Laravel con notación de arreglos o puntos:
 * - "availabilities.0" -> "availabilities"
 * - "subjects.2" -> "subjects"
 * - "items.0.price" -> "items" (o se mapea directamente si el schema lo soporta)
 */
export function normalizeBackendFieldName(backendKey: string): string {
  // Si contiene un punto seguido de un número (ej. "availabilities.0"), extraemos el nombre base
  if (/^([a-zA-Z0-9_]+)\.\d+/.test(backendKey)) {
    const match = backendKey.match(/^([a-zA-Z0-9_]+)\.\d+/);
    return match ? match[1] : backendKey;
  }
  return backendKey;
}

/**
 * Mapea los errores de validación de una ApiError a los campos de React Hook Form.
 */
export function applyFormErrors<TFieldValues extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<TFieldValues>,
  options: ApplyFormErrorsOptions<TFieldValues> = {},
): FormErrorResult {
  const result: FormErrorResult = {
    hasFieldErrors: false,
    mappedFields: [],
    unhandledErrors: [],
  };

  if (!isApiError(error) || Object.keys(error.fieldErrors).length === 0) {
    if (isApiError(error) && error.message) {
      result.globalMessage = error.message;
    }
    return result;
  }

  const { customFieldMap = {} } = options;
  const fieldErrors = error.fieldErrors;

  for (const [rawKey, rawMessages] of Object.entries(fieldErrors)) {
    const messages = Array.isArray(rawMessages) ? rawMessages : [String(rawMessages)];
    const message = messages.filter(Boolean).join(". ");
    if (!message) continue;

    // Buscar si hay un mapeo personalizado o usar el campo normalizado
    const targetKey = customFieldMap[rawKey] || customFieldMap[normalizeBackendFieldName(rawKey)] || rawKey;
    const normalizedKey = normalizeBackendFieldName(targetKey);

    try {
      // Intentamos asignar el error al path exacto o normalizado
      setError(targetKey as Path<TFieldValues>, {
        type: "server",
        message,
      });
      result.hasFieldErrors = true;
      result.mappedFields.push(targetKey);

      // Si el targetKey era con índice (ej. availabilities.0) y normalizado es diferente,
      // también asignamos al base para que el grupo de campos lo refleje
      if (normalizedKey !== targetKey) {
        setError(normalizedKey as Path<TFieldValues>, {
          type: "server",
          message,
        });
        result.mappedFields.push(normalizedKey);
      }
    } catch {
      // Si el campo no existe en el schema del formulario, lo guardamos como no mapeado
      result.unhandledErrors.push(`${rawKey}: ${message}`);
    }
  }

  return result;
}

export interface HandleFormSubmitErrorOptions<TFieldValues extends FieldValues>
  extends ApplyFormErrorsOptions<TFieldValues> {
  /** Mensaje por defecto si no se puede determinar la causa del error */
  defaultMessage?: string;
  /** Si debe enfocar automáticamente el primer campo con error (default: true) */
  focusFirstError?: boolean;
  /** Si debe mostrar un toast explicativo cuando hay errores de validación (default: true) */
  showValidationToast?: boolean;
}

/**
 * Manejador universal de errores al enviar un formulario con React Hook Form.
 * - Mapea errores 422 a los campos correspondientes.
 * - Muestra toast claro ante errores globales, de servidor, permisos o integridad.
 * - Enfoca el primer campo inválido.
 */
export function handleFormSubmitError<TFieldValues extends FieldValues>(
  error: unknown,
  form: UseFormReturn<TFieldValues>,
  options: HandleFormSubmitErrorOptions<TFieldValues> = {},
): FormErrorResult {
  const {
    defaultMessage = "Error al procesar el formulario.",
    focusFirstError = true,
    showValidationToast = true,
    customFieldMap,
  } = options;

  const result = applyFormErrors(error, form.setError, { customFieldMap });

  if (result.hasFieldErrors) {
    if (result.unhandledErrors.length > 0) {
      toast.error(`Errores en el formulario: ${result.unhandledErrors.join(". ")}`);
    } else if (showValidationToast) {
      toast.error("Por favor, revisa los campos señalados en el formulario.");
    }

    if (focusFirstError && result.mappedFields.length > 0) {
      const firstField = result.mappedFields[0];
      try {
        form.setFocus(firstField as Path<TFieldValues>);
      } catch {
        // Ignorar si el campo no es focuseable
      }
    }
  } else {
    // Error global / no asociado a campos (401, 403, 404, 422 integridad, 500, red, etc.)
    const message = getErrorMessage(error, defaultMessage);
    toast.error(message);
  }

  return result;
}

/**
 * Manejador estándar de errores para acciones que no son formularios (eliminaciones, cambios de estado, etc.)
 * Garantiza que se muestre el mensaje real devuelto por el backend (como restricciones de clave foránea).
 */
export function handleActionError(
  error: unknown,
  fallbackMessage = "Ocurrió un error al procesar la solicitud.",
): string {
  const message = getErrorMessage(error, fallbackMessage);
  toast.error(message);
  return message;
}
