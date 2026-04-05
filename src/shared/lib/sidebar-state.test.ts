import { describe, expect, it } from "vitest"

import {
  getSidebarDefaultOpen,
  serializeSidebarState,
} from "./sidebar-state"

describe("sidebar state", () => {
  it("mantiene el sidebar abierto cuando no hay preferencia guardada", () => {
    expect(getSidebarDefaultOpen()).toBe(true)
  })

  it("solo lo cierra cuando existe una preferencia explicita de colapsado", () => {
    expect(getSidebarDefaultOpen("collapsed")).toBe(false)
  })

  it("ignora cookies antiguas o ambiguas y vuelve a abrir por defecto", () => {
    expect(getSidebarDefaultOpen("false")).toBe(true)
    expect(getSidebarDefaultOpen("true")).toBe(true)
  })

  it("serializa el estado con valores explicitos", () => {
    expect(serializeSidebarState(true)).toBe("expanded")
    expect(serializeSidebarState(false)).toBe("collapsed")
  })
})