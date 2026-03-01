import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockCases, mockActivities, mockUsers } from "@/shared/lib/mock-data";
import type {
  Case,
  Activity,
  User,
  CaseStatus,
  Priority,
  CaseSubject,
} from "@/shared/lib/types";

// ─── Tipos del store ──────────────────────────────────────────────────────────

interface CasesState {
  // Estado (BD simulada)
  cases: Case[];
  activities: Activity[];
  users: User[];

  // ─── Queries ────────────────────────────────────────────────────────────────
  getCaseById: (id: string) => Case | undefined;
  getCasesByStatus: (status: CaseStatus) => Case[];
  getCasesByAssignee: (assigneeId: string) => Case[];
  getActivitiesForCase: (caseId: string) => Activity[];
  getLawyers: () => User[];
  getLawyerById: (id: string) => User | undefined;
  getOnDutyLawyers: () => User[];
  getMasters: () => User[];

  // ─── Mutaciones (Admin) ─────────────────────────────────────────────────────
  assignLawyer: (caseId: string, lawyerId: string) => void;
  unassignLawyer: (caseId: string) => void;
  changePriority: (caseId: string, priority: Priority) => void;
  changeSubject: (caseId: string, subject: CaseSubject) => void;
  updateCase: (caseId: string, updates: Partial<Case>) => void;
  addCase: (newCase: Case) => void;
  deleteCase: (caseId: string) => void;

  // ─── Mutaciones (Abogado) ───────────────────────────────────────────────────
  markAsReceived: (caseId: string) => void;
  scheduleCall: (caseId: string, date: Date) => void;
  markCallCompleted: (caseId: string) => void;
  markCallMissed: (caseId: string, reason: string) => void;
  requestHelp: (caseId: string) => void;
  finalizeCase: (caseId: string, report: string) => void;

  // ─── Actividad ──────────────────────────────────────────────────────────────
  addActivity: (activity: Omit<Activity, "id">) => void;

  // ─── Reset ──────────────────────────────────────────────────────────────────
  resetToInitial: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

let activityCounter = mockActivities.length + 1;

function generateActivityId(): string {
  const id = `ACT-${String(activityCounter).padStart(3, "0")}`;
  activityCounter++;
  return id;
}

let caseCounter = mockCases.length + 1;

export function generateCaseId(): string {
  const id = `CASE-${String(caseCounter).padStart(3, "0")}`;
  caseCounter++;
  return id;
}

// ─── Serializador de Dates ────────────────────────────────────────────────────
// Zustand persist serializa a JSON, perdiendo objetos Date.
// Rehydratamos las fechas al cargar del storage.

function rehydrateDates(cases: Case[]): Case[] {
  return cases.map((c) => ({
    ...c,
    createdAt: new Date(c.createdAt),
    receivedAt: c.receivedAt ? new Date(c.receivedAt) : null,
    scheduledCallAt: c.scheduledCallAt ? new Date(c.scheduledCallAt) : null,
    closedAt: c.closedAt ? new Date(c.closedAt) : null,
  }));
}

function rehydrateActivities(activities: Activity[]): Activity[] {
  return activities.map((a) => ({
    ...a,
    timestamp: new Date(a.timestamp),
  }));
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useCasesStore = create<CasesState>()(
  persist(
    (set, get) => ({
      // Estado inicial con mock data
      cases: [...mockCases],
      activities: [...mockActivities],
      users: [...mockUsers],

      // ─── Queries ──────────────────────────────────────────────────────────

      getCaseById: (id) => get().cases.find((c) => c.id === id),

      getCasesByStatus: (status) => get().cases.filter((c) => c.status === status),

      getCasesByAssignee: (assigneeId) =>
        get().cases.filter((c) => c.assigneeId === assigneeId),

      getActivitiesForCase: (caseId) =>
        get().activities.filter((a) => a.caseId === caseId),

      getLawyers: () => get().users.filter((u) => u.role === "abogado"),

      getLawyerById: (id) =>
        get().users.find(
          (u) => u.id === id && (u.role === "abogado" || u.role === "master")
        ),

      getOnDutyLawyers: () =>
        get().users.filter((u) => u.role === "abogado" && u.onDuty),

      getMasters: () => get().users.filter((u) => u.role === "master"),

      // ─── Mutaciones (Admin) ───────────────────────────────────────────────

      assignLawyer: (caseId, lawyerId) => {
        const lawyer = get().getLawyerById(lawyerId);
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? { ...c, assigneeId: lawyerId, status: "asignado" as CaseStatus }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: `Caso asignado a ${lawyer?.name ?? "abogado desconocido"}`,
          timestamp: new Date(),
        });
      },

      unassignLawyer: (caseId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? { ...c, assigneeId: null, status: "por_asignar" as CaseStatus }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: "Abogado desasignado del caso",
          timestamp: new Date(),
        });
      },

      changePriority: (caseId, priority) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, priority } : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: `Prioridad cambiada a ${priority}`,
          timestamp: new Date(),
        });
      },

      changeSubject: (caseId, subject) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, subject } : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: `Materia cambiada a ${subject}`,
          timestamp: new Date(),
        });
      },

      updateCase: (caseId, updates) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, ...updates } : c
          ),
        }));
      },

      addCase: (newCase) => {
        set((state) => ({
          cases: [newCase, ...state.cases],
        }));
        get().addActivity({
          caseId: newCase.id,
          userId: "system",
          action: "Caso creado en el sistema",
          timestamp: new Date(),
        });
      },

      deleteCase: (caseId) => {
        set((state) => ({
          cases: state.cases.filter((c) => c.id !== caseId),
          activities: state.activities.filter((a) => a.caseId !== caseId),
        }));
      },

      // ─── Mutaciones (Abogado) ─────────────────────────────────────────────

      markAsReceived: (caseId) => {
        const now = new Date();
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? { ...c, receivedAt: now, status: "recibido" as CaseStatus }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: "Caso marcado como recibido por el abogado",
          timestamp: now,
        });
      },

      scheduleCall: (caseId, date) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  scheduledCallAt: date,
                  status: "en_llamada" as CaseStatus,
                }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: `Llamada agendada para ${date.toLocaleDateString("es-VE")}`,
          timestamp: new Date(),
        });
      },

      markCallCompleted: (caseId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, callCompleted: true } : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: "Llamada completada exitosamente",
          timestamp: new Date(),
        });
      },

      markCallMissed: (caseId, reason) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  callMissedReason: reason,
                  scheduledCallAt: null,
                  callCompleted: false,
                  status: "recibido" as CaseStatus,
                }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: `Llamada fallida: ${reason}. Caso marcado para re-agendar.`,
          timestamp: new Date(),
        });
      },

      requestHelp: (caseId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, needsHelp: true } : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: "⚠️ URGENTE: Abogado solicitó ayuda del Master",
          timestamp: new Date(),
        });
      },

      finalizeCase: (caseId, report) => {
        const now = new Date();
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  report,
                  closedAt: now,
                  status: "finalizado" as CaseStatus,
                  callCompleted: true,
                }
              : c
          ),
        }));
        get().addActivity({
          caseId,
          userId: "system",
          action: "Caso finalizado — Reporte de cierre cargado",
          timestamp: now,
        });
      },

      // ─── Actividad ────────────────────────────────────────────────────────

      addActivity: (activity) => {
        const newActivity: Activity = {
          ...activity,
          id: generateActivityId(),
        };
        set((state) => ({
          activities: [...state.activities, newActivity],
        }));
      },

      // ─── Reset ────────────────────────────────────────────────────────────

      resetToInitial: () => {
        activityCounter = mockActivities.length + 1;
        caseCounter = mockCases.length + 1;
        set({
          cases: [...mockCases],
          activities: [...mockActivities],
          users: [...mockUsers],
        });
      },
    }),
    {
      name: "legalcontigo-cases-db",
      // Rehydratar Dates al cargar del localStorage
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.cases = rehydrateDates(state.cases);
          state.activities = rehydrateActivities(state.activities);
        }
      },
    }
  )
);
