import type { UseFormReturn } from "react-hook-form";
import { describe, it, expect, vi } from "vitest";
import {
  applyFormErrors,
  handleFormSubmitError,
  normalizeBackendFieldName,
  handleActionError,
} from "./form-errors";
import { ApiError } from "@/shared/lib/api/errors";
import { toast } from "sonner";

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

describe("Form Errors Utility", () => {
  it("normaliza nombres de campo de Laravel con notación de arreglos", () => {
    expect(normalizeBackendFieldName("availabilities.0")).toBe("availabilities");
    expect(normalizeBackendFieldName("subjects.5")).toBe("subjects");
    expect(normalizeBackendFieldName("name")).toBe("name");
    expect(normalizeBackendFieldName("account_id")).toBe("account_id");
  });

  it("aplica errores a setError de React Hook Form correctamente", () => {
    const setError = vi.fn();
    const apiError = new ApiError(422, "Unprocessable Entity", {
      error: "Error de validación",
      messages: {
        email: ["El correo electrónico ya existe."],
        "availabilities.0": ["Disponibilidad no válida."],
      },
    });

    const result = applyFormErrors(apiError, setError);

    expect(result.hasFieldErrors).toBe(true);
    expect(setError).toHaveBeenCalledWith("email", {
      type: "server",
      message: "El correo electrónico ya existe.",
    });
    // Se mapea tanto el path original como el normalizado
    expect(setError).toHaveBeenCalledWith("availabilities.0", {
      type: "server",
      message: "Disponibilidad no válida.",
    });
    expect(setError).toHaveBeenCalledWith("availabilities", {
      type: "server",
      message: "Disponibilidad no válida.",
    });
  });

  it("soporta mapeo personalizado de campos (customFieldMap)", () => {
    const setError = vi.fn();
    const apiError = new ApiError(422, "Unprocessable Entity", {
      messages: {
        backend_name: ["Nombre inválido"],
      },
    });

    const result = applyFormErrors(apiError, setError, {
      customFieldMap: {
        backend_name: "name",
      },
    });

    expect(result.hasFieldErrors).toBe(true);
    expect(setError).toHaveBeenCalledWith("name", {
      type: "server",
      message: "Nombre inválido",
    });
  });

  it("handleFormSubmitError maneja errores de validación y enfoca el primer campo", () => {
    const setError = vi.fn();
    const setFocus = vi.fn();
    const form = {
      setError,
      setFocus,
    } as unknown as UseFormReturn<{ name: string }>;

    const apiError = new ApiError(422, "Unprocessable Entity", {
      messages: {
        name: ["El nombre es obligatorio."],
      },
    });

    const result = handleFormSubmitError(apiError, form);

    expect(result.hasFieldErrors).toBe(true);
    expect(setError).toHaveBeenCalledWith("name", {
      type: "server",
      message: "El nombre es obligatorio.",
    });
    expect(setFocus).toHaveBeenCalledWith("name");
    expect(toast.error).toHaveBeenCalledWith(
      "Por favor, revisa los campos señalados en el formulario."
    );
  });

  it("handleFormSubmitError muestra toast ante errores que no son de validación de campos", () => {
    const setError = vi.fn();
    const setFocus = vi.fn();
    const form = {
      setError,
      setFocus,
    } as unknown as UseFormReturn<{ name: string }>;

    const apiError = new ApiError(500, "Internal Server Error", {
      error: "Error interno del servidor.",
    });

    const result = handleFormSubmitError(apiError, form);

    expect(result.hasFieldErrors).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Error interno del servidor.");
  });

  it("handleActionError muestra toast con el mensaje real del error", () => {
    const apiError = new ApiError(422, "Unprocessable Entity", {
      error: "Restricción de integridad referencial",
      message: "No se puede eliminar porque tiene datos dependientes.",
    });

    const msg = handleActionError(apiError, "Error al eliminar");
    expect(msg).toBe("No se puede eliminar porque tiene datos dependientes.");
    expect(toast.error).toHaveBeenCalledWith(
      "No se puede eliminar porque tiene datos dependientes."
    );
  });
});
