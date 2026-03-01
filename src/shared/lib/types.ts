// Type definitions for LegalContigo platform

export type UserRole = "master" | "admin" | "abogado" | "sin_rol";

export type CaseStatus =
    | "por_asignar"   // Nuevo caso, esperando triaje y asignación
    | "asignado"      // Asignado a abogado, esperando aceptación
    | "recibido"      // Abogado aceptó el caso (genera timestamp)
    | "en_llamada"    // Coordinando/en llamada con cliente
    | "finalizado";   // Caso cerrado con reporte

export type Priority = "baja" | "media" | "alta";

export type CaseSubject =
    | "civil"
    | "laboral"
    | "mercantil"
    | "penal"
    | "familiar"
    | "otro";

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    avatar?: string;
    onDuty?: boolean; // Si el abogado está "En Guardia"
    specialties?: CaseSubject[];
}

export interface Case {
    id: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    description: string;
    subject: CaseSubject | null; // Materia asignada por admin
    createdAt: Date;
    status: CaseStatus;
    priority: Priority;
    assigneeId: string | null;
    receivedAt: Date | null;    // Timestamp cuando abogado acepta
    scheduledCallAt: Date | null;
    callCompleted: boolean;
    callMissedReason?: string;
    report: string | null;
    closedAt: Date | null;
    needsHelp: boolean;         // Abogado escaló al Master
    attachments?: string[];     // Archivos adjuntos del cliente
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
