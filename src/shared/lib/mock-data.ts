// Mock data for LegalContigo platform
import { Case, User, Activity, CaseStatus, Priority } from "./types";

export const mockUsers: User[] = [
  {
    id: "1",
    email: "admin@legalcontigo.com",
    name: "Carlos Administrador",
    role: "master",
    avatar: "/avatars/admin.jpg",
  },
  {
    id: "2",
    email: "abogado1@legalcontigo.com",
    name: "Dr. María González",
    role: "abogado",
    avatar: "/avatars/lawyer1.jpg",
  },
  {
    id: "3",
    email: "abogado2@legalcontigo.com",
    name: "Dr. Juan Pérez",
    role: "abogado",
    avatar: "/avatars/lawyer2.jpg",
  },
];

export const mockCases: Case[] = [
  {
    id: "CASE-001",
    clientName: "Roberto Méndez",
    clientEmail: "roberto.mendez@email.com",
    clientPhone: "+58 412-555-1234",
    description: "Consulta sobre divorcio y custodia de menores",
    createdAt: new Date("2026-01-20T10:00:00"),
    status: "sin_asignar",
    priority: "alta",
    assigneeId: null,
    receivedAt: null,
    scheduledCallAt: null,
    callCompleted: false,
    report: null,
    closedAt: null,
    needsHelp: false,
  },
  {
    id: "CASE-002",
    clientName: "Ana Martínez",
    clientEmail: "ana.martinez@email.com",
    clientPhone: "+58 414-555-5678",
    description: "Asesoría para creación de empresa SAS",
    createdAt: new Date("2026-01-21T14:30:00"),
    status: "asignado",
    priority: "media",
    assigneeId: "2",
    receivedAt: new Date("2026-01-21T15:00:00"),
    scheduledCallAt: new Date("2026-01-27T10:00:00"),
    callCompleted: false,
    report: null,
    closedAt: null,
    needsHelp: false,
  },
  {
    id: "CASE-003",
    clientName: "Pedro Ramírez",
    clientEmail: "pedro.ramirez@email.com",
    clientPhone: "+58 424-555-9012",
    description: "Revisión de contrato de arrendamiento comercial",
    createdAt: new Date("2026-01-22T09:15:00"),
    status: "agendando",
    priority: "baja",
    assigneeId: "3",
    receivedAt: new Date("2026-01-22T10:00:00"),
    scheduledCallAt: new Date("2026-01-28T11:00:00"),
    callCompleted: false,
    report: null,
    closedAt: null,
    needsHelp: false,
  },
  {
    id: "CASE-004",
    clientName: "Luisa Fernández",
    clientEmail: "luisa.fernandez@email.com",
    clientPhone: "+58 416-555-3456",
    description: "Demanda laboral por despido injustificado",
    createdAt: new Date("2026-01-18T16:45:00"),
    status: "finalizado",
    priority: "alta",
    assigneeId: "2",
    receivedAt: new Date("2026-01-18T17:00:00"),
    scheduledCallAt: new Date("2026-01-20T09:00:00"),
    callCompleted: true,
    report: "Se brindó asesoría completa sobre los derechos del trabajador. Se preparó documentación para demanda. Cliente satisfecho con el servicio.",
    closedAt: new Date("2026-01-23T14:00:00"),
    needsHelp: false,
  },
  {
    id: "CASE-005",
    clientName: "Miguel Torres",
    clientEmail: "miguel.torres@email.com",
    clientPhone: "+58 412-555-7890",
    description: "Consulta sobre herencia y sucesión",
    createdAt: new Date("2026-01-24T08:00:00"),
    status: "sin_asignar",
    priority: "media",
    assigneeId: null,
    receivedAt: null,
    scheduledCallAt: null,
    callCompleted: false,
    report: null,
    closedAt: null,
    needsHelp: false,
  },
  {
    id: "CASE-006",
    clientName: "Carmen Díaz",
    clientEmail: "carmen.diaz@email.com",
    clientPhone: "+58 424-555-2345",
    description: "Defensa penal por caso de tránsito",
    createdAt: new Date("2026-01-25T11:30:00"),
    status: "asignado",
    priority: "alta",
    assigneeId: "3",
    receivedAt: null,
    scheduledCallAt: null,
    callCompleted: false,
    report: null,
    closedAt: null,
    needsHelp: true, // Needs escalation
  },
];

export const mockActivities: Activity[] = [
  {
    id: "ACT-001",
    caseId: "CASE-002",
    userId: "1",
    action: "Caso asignado a Dr. María González",
    timestamp: new Date("2026-01-21T14:35:00"),
  },
  {
    id: "ACT-002",
    caseId: "CASE-002",
    userId: "2",
    action: "Caso marcado como recibido",
    timestamp: new Date("2026-01-21T15:00:00"),
  },
  {
    id: "ACT-003",
    caseId: "CASE-002",
    userId: "2",
    action: "Llamada agendada para 27/01/2026 10:00 AM",
    timestamp: new Date("2026-01-22T09:00:00"),
  },
  {
    id: "ACT-004",
    caseId: "CASE-004",
    userId: "2",
    action: "Caso finalizado - Reporte enviado",
    timestamp: new Date("2026-01-23T14:00:00"),
  },
  {
    id: "ACT-005",
    caseId: "CASE-006",
    userId: "3",
    action: "URGENTE: Solicitó ayuda del Master",
    timestamp: new Date("2026-01-25T12:00:00"),
  },
];

// Helper functions
export function getCasesByStatus(status: CaseStatus): Case[] {
  return mockCases.filter((c) => c.status === status);
}

export function getCasesByAssignee(assigneeId: string): Case[] {
  return mockCases.filter((c) => c.assigneeId === assigneeId);
}

export function getLawyerById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id && u.role === "abogado");
}

export function getLawyers(): User[] {
  return mockUsers.filter((u) => u.role === "abogado");
}

export function getActivitiesForCase(caseId: string): Activity[] {
  return mockActivities.filter((a) => a.caseId === caseId);
}
