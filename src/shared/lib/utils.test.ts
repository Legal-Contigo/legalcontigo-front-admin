import { describe, it, expect } from "vitest";
import { cn } from "./utils";

describe("cn (className merge utility)", () => {
  it("combina clases simples", () => {
    expect(cn("px-2", "py-1")).toBe("px-2 py-1");
  });

  it("resuelve conflictos de tailwind (última clase gana)", () => {
    const result = cn("px-2", "px-4");
    expect(result).toBe("px-4");
  });

  it("filtra valores falsy", () => {
    expect(cn("px-2", false && "hidden", null, undefined, "py-1")).toBe(
      "px-2 py-1"
    );
  });

  it("retorna string vacío sin argumentos", () => {
    expect(cn()).toBe("");
  });
});
