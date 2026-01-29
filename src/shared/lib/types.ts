// Type definitions for LegalContigo platform

export type UserRole = "master" | "abogado";

export type CaseStatus = "sin_asignar" | "asignado" | "agendando" | "finalizado";

export type Priority = "baja" | "media" | "alta";

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string;
}

export interface Case {
    id: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    description: string;
    createdAt: Date;
    status: CaseStatus;
    priority: Priority;
    assigneeId: string | null;
    receivedAt: Date | null;
    scheduledCallAt: Date | null;
    callCompleted: boolean;
    callMissedReason?: string;
    report: string | null;
    closedAt: Date | null;
    needsHelp: boolean;
}

export interface Activity {
    id: string;
    caseId: string;
    userId: string;
    action: string;
    timestamp: Date;
}

// Session types for Auth.js
export interface SessionUser {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string;
}
