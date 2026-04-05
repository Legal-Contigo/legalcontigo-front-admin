import type { ApiCaseDetail, ApiSubject } from "@/shared/lib/api/types";
import type { CaseStatus, CaseSubject, Priority } from "@/shared/lib/types";

export interface CaseActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  createdBy?: string | null;
  isMock?: boolean;
}

export const CASE_STATUS_OPTIONS = [
  { value: 1, label: "Pendiente", uiStatus: "por_asignar" as const },
  { value: 2, label: "Asignado", uiStatus: "asignado" as const },
  { value: 3, label: "Recibido", uiStatus: "recibido" as const },
  { value: 4, label: "En llamada", uiStatus: "en_llamada" as const },
  { value: 5, label: "Finalizado", uiStatus: "finalizado" as const },
  { value: 6, label: "Cancelado", uiStatus: "cancelado" as const },
  { value: 7, label: "Rechazado", uiStatus: "rechazado" as const },
  { value: 8, label: "Transferido", uiStatus: "transferido" as const },
  { value: 9, label: "Enviar presupuesto", uiStatus: "enviar_presupuesto" as const },
  { value: 10, label: "En espera de aprobación", uiStatus: "en_espera_aprobacion" as const },
  { value: 11, label: "En ejecución", uiStatus: "en_ejecucion" as const },
] as const;

export function mapApiPriorityToUi(priority: string | null): Priority | null {
  if (priority === "low") return "baja";
  if (priority === "medium") return "media";
  if (priority === "high") return "alta";
  return null;
}

export function mapUiPriorityToApi(priority: Priority): "low" | "medium" | "high" {
  if (priority === "baja") return "low";
  if (priority === "media") return "medium";
  return "high";
}

export function mapApiStatusToUi(status: string | null): CaseStatus | null {
  const normalized = status?.toLowerCase();

  switch (normalized) {
    case "pendiente":
      return "por_asignar";
    case "asignado":
      return "asignado";
    case "recibido":
      return "recibido";
    case "en llamada":
      return "en_llamada";
    case "finalizado":
      return "finalizado";
    case "cancelado":
      return "cancelado";
    case "rechazado":
      return "rechazado";
    case "transferido":
      return "transferido";
    case "enviar presupuesto":
      return "enviar_presupuesto";
    case "en espera de aprobación":
    case "en espera de aprobacion":
      return "en_espera_aprobacion";
    case "en ejecución":
    case "en ejecucion":
      return "en_ejecucion";
    default:
      return null;
  }
}

export function mapApiSubjectToUi(subject: string | null): CaseSubject | null {
  const normalized = subject?.toLowerCase();

  if (
    normalized === "civil" ||
    normalized === "laboral" ||
    normalized === "mercantil" ||
    normalized === "penal" ||
    normalized === "familiar" ||
    normalized === "otro"
  ) {
    return normalized;
  }

  return null;
}

export function getCaseStatusOptionByLabel(status: string | null) {
  const normalized = status?.toLowerCase();
  return CASE_STATUS_OPTIONS.find((option) => option.label.toLowerCase() === normalized);
}

export function getSubjectIdByName(subjects: ApiSubject[], subjectName: string | null) {
  if (!subjectName) return undefined;
  const match = subjects.find((subject) => subject.name.toLowerCase() === subjectName.toLowerCase());
  return match?.id;
}

export function getCaseClientFullName(caseDetail: ApiCaseDetail) {
  return [
    caseDetail.client?.name,
    caseDetail.client?.second_name,
    caseDetail.client?.last_name,
    caseDetail.client?.second_last_name,
  ]
    .filter(Boolean)
    .join(" ");
}

export function buildCaseActivityFeed(
  caseDetail: ApiCaseDetail,
  localEvents: CaseActivityItem[],
): CaseActivityItem[] {
  const events: CaseActivityItem[] = [];

  events.push({
    id: `case-${caseDetail.id}-snapshot`,
    title: "Caso cargado desde backend",
    description: `Se obtuvo el detalle del caso ${caseDetail.code ?? caseDetail.id}.`,
    timestamp: new Date().toISOString(),
    isMock: true,
  });

  if (caseDetail.lawyer) {
    events.push({
      id: `case-${caseDetail.id}-lawyer`,
      title: "Abogado vinculado",
      description: `${caseDetail.lawyer.name ?? ""} ${caseDetail.lawyer.last_name ?? ""}`.trim(),
      timestamp: new Date().toISOString(),
      isMock: true,
    });
  }

  if (caseDetail.parent) {
    events.push({
      id: `case-${caseDetail.id}-parent`,
      title: "Subcaso detectado",
      description: `Deriva del caso padre ${caseDetail.parent.code ?? caseDetail.parent.id}.`,
      timestamp: new Date().toISOString(),
      isMock: true,
    });
  }

  if ((caseDetail.sub_cases?.length ?? 0) > 0) {
    events.push({
      id: `case-${caseDetail.id}-children`,
      title: "Caso con derivados",
      description: `Este caso tiene ${caseDetail.sub_cases?.length ?? 0} subcasos asociados.`,
      timestamp: new Date().toISOString(),
      isMock: true,
    });
  }

  return [...localEvents, ...events].sort((eventA, eventB) =>
    new Date(eventB.timestamp).getTime() - new Date(eventA.timestamp).getTime(),
  );
}