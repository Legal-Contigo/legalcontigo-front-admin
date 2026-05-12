// Type definitions for LegalContigo platform

export type UserRole =
    | "super-admin"
    | "usuario"
    | "abogado"
    | "cliente"
    | "sin_rol";

export interface UserRoleData {
    id: string | number;
    name: UserRole;
    color?: string | null;
}

export type CaseStatus =
    | "por_asignar"        // 1 - Nuevo caso, esperando triaje y asignación
    | "asignado"           // 2 - Asignado a abogado, esperando aceptación
    | "recibido"           // 3 - Abogado aceptó el caso (genera timestamp)
    | "en_llamada"         // 4 - Coordinando/en llamada con cliente
    | "finalizado"         // 5 - Caso cerrado con reporte
    | "cancelado"          // 6 - Caso cancelado
    | "rechazado"          // 7 - Caso rechazado
    | "transferido"        // 8 - Caso transferido a otro abogado
    | "enviar_presupuesto" // 9 - Enviar presupuesto (sub-caso)
    | "en_espera_aprobacion" // 10 - En espera de aprobación (sub-caso)
    | "en_ejecucion";      // 11 - En ejecución (sub-caso)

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
    roles?: UserRoleData[];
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
    roles?: UserRoleData[];
    avatar?: string;
}
