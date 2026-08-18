import { describe, it, expect } from "vitest";
import { ApiError, getErrorMessage, isApiError } from "./errors";

describe("ApiError Domain", () => {
  it("extrae fieldErrors del formato de CustomExceptionHandler { messages: { ... } }", () => {
    const error = new ApiError(422, "Unprocessable Entity", {
      error: "Error de validación",
      messages: {
        email: ["El correo electrónico ya ha sido registrado."],
        identification: ["La identificación ya existe."],
      },
    });

    expect(error.status).toBe(422);
    expect(error.isValidationError()).toBe(true);
    expect(error.fieldErrors).toEqual({
      email: ["El correo electrónico ya ha sido registrado."],
      identification: ["La identificación ya existe."],
    });
    expect(error.getFieldErrorMessage("email")).toBe(
      "El correo electrónico ya ha sido registrado."
    );
    expect(error.message).toContain("El correo electrónico ya ha sido registrado.");
  });

  it("extrae fieldErrors del formato estándar de Laravel ValidationException { errors: { ... } }", () => {
    const error = new ApiError(422, "Unprocessable Entity", {
      message: "The given data was invalid.",
      errors: {
        name: ["The name field is required."],
        "availabilities.0": ["The selected availability is invalid."],
      },
    });

    expect(error.isValidationError()).toBe(true);
    expect(error.fieldErrors["name"]).toEqual(["The name field is required."]);
    expect(error.fieldErrors["availabilities.0"]).toEqual([
      "The selected availability is invalid.",
    ]);
  });

  it("identifica restricciones de clave foránea e integridad referencial SQL 23000", () => {
    const error = new ApiError(422, "Unprocessable Entity", {
      error: "Restricción de integridad referencial",
      message:
        "No se puede eliminar o modificar este registro porque posee transacciones, movimientos o datos dependientes asociados.",
    });

    expect(error.status).toBe(422);
    expect(error.isIntegrityError()).toBe(true);
    expect(error.message).toBe(
      "No se puede eliminar o modificar este registro porque posee transacciones, movimientos o datos dependientes asociados."
    );
  });

  it("identifica errores 401 Unauthorized", () => {
    const error = new ApiError(401, "Unauthorized", {
      error: "No autenticado",
      message: "Token inválido o faltante.",
    });

    expect(error.isUnauthorized()).toBe(true);
    expect(error.message).toBe("Token inválido o faltante.");
  });

  it("identifica errores 404 Not Found de ModelErrors", () => {
    const error = new ApiError(404, "Not Found", {
      success: false,
      message: "Abogado no se encontró o No existe.",
    });

    expect(error.isNotFound()).toBe(true);
    expect(error.message).toBe("Abogado no se encontró o No existe.");
  });

  it("identifica errores 403 Forbidden", () => {
    const error = new ApiError(403, "Forbidden", {
      message: "No tienes acceso a esta cita.",
    });

    expect(error.isForbidden()).toBe(true);
    expect(error.message).toBe("No tienes acceso a esta cita.");
  });

  it("identifica errores 500 de Servidor", () => {
    const error = new ApiError(500, "Internal Server Error", {
      error: "Se produjo un error en el servidor.",
    });

    expect(error.isServerError()).toBe(true);
    expect(error.message).toBe("Se produjo un error en el servidor.");
  });

  it("identifica errores de Red (status 0)", () => {
    const error = new ApiError(0, "Error de red", null);

    expect(error.isNetworkError()).toBe(true);
    expect(error.message).toBe(
      "No se pudo conectar con el servidor. Verifica tu conexión a internet."
    );
  });

  it("getErrorMessage retorna mensaje adecuado ante diversos tipos de error", () => {
    expect(getErrorMessage(new Error("Fallo manual"))).toBe("Fallo manual");
    expect(getErrorMessage("Error en string")).toBe("Error en string");
    expect(getErrorMessage(null, "Fallback")).toBe("Fallback");
  });

  it("isApiError valida correctamente la instancia", () => {
    expect(isApiError(new ApiError(400, "Bad Request", {}))).toBe(true);
    expect(isApiError(new Error("Normal error"))).toBe(false);
    expect(isApiError("Error string")).toBe(false);
  });
});
