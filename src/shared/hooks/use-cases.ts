import { useCasesStore } from "@/shared/stores/cases-store";
import type { Case, CaseStatus, Priority, CaseSubject } from "@/shared/lib/types";

/**
 * Hook principal para consumir y mutar la BD simulada de casos.
 * Reemplazar por llamadas reales al backend cuando estén listas.
 */
export function useCases() {
  const cases = useCasesStore((s) => s.cases);
  const assignLawyer = useCasesStore((s) => s.assignLawyer);
  const unassignLawyer = useCasesStore((s) => s.unassignLawyer);
  const changePriority = useCasesStore((s) => s.changePriority);
  const changeSubject = useCasesStore((s) => s.changeSubject);
  const updateCase = useCasesStore((s) => s.updateCase);
  const addCase = useCasesStore((s) => s.addCase);
  const deleteCase = useCasesStore((s) => s.deleteCase);
  const getLawyers = useCasesStore((s) => s.getLawyers);
  const getLawyerById = useCasesStore((s) => s.getLawyerById);

  return {
    cases,
    assignLawyer,
    unassignLawyer,
    changePriority,
    changeSubject,
    updateCase,
    addCase,
    deleteCase,
    getLawyers,
    getLawyerById,
  };
}

/**
 * Hook para la vista del abogado — filtra por assigneeId automáticamente.
 *
 * Cuando `userRole` es "admin" o "sin_rol", muestra TODOS los casos asignados
 * (no "por_asignar") para que el admin pueda hacer demo completa de la vista.
 */
export function useLawyerCases(
  lawyerId: string | undefined,
  userRole?: string,
) {
  const cases = useCasesStore((s) => s.cases);
  const markAsReceived = useCasesStore((s) => s.markAsReceived);
  const scheduleCall = useCasesStore((s) => s.scheduleCall);
  const markCallCompleted = useCasesStore((s) => s.markCallCompleted);
  const markCallMissed = useCasesStore((s) => s.markCallMissed);
  const requestHelp = useCasesStore((s) => s.requestHelp);
  const finalizeCase = useCasesStore((s) => s.finalizeCase);

  const isAdminDemo = userRole === "admin" || userRole === "sin_rol";

  const myCases = isAdminDemo
    ? cases.filter((c) => c.status !== "por_asignar")
    : lawyerId
      ? cases.filter((c) => c.assigneeId === lawyerId)
      : [];

  return {
    cases: myCases,
    markAsReceived,
    scheduleCall,
    markCallCompleted,
    markCallMissed,
    requestHelp,
    finalizeCase,
  };
}

/**
 * Hook para obtener un caso individual por ID con sus actividades.
 */
export function useCaseDetail(caseId: string) {
  const getCaseById = useCasesStore((s) => s.getCaseById);
  const getActivitiesForCase = useCasesStore((s) => s.getActivitiesForCase);
  const getLawyerById = useCasesStore((s) => s.getLawyerById);
  const assignLawyer = useCasesStore((s) => s.assignLawyer);
  const changePriority = useCasesStore((s) => s.changePriority);
  const changeSubject = useCasesStore((s) => s.changeSubject);
  const markAsReceived = useCasesStore((s) => s.markAsReceived);
  const scheduleCall = useCasesStore((s) => s.scheduleCall);
  const markCallCompleted = useCasesStore((s) => s.markCallCompleted);
  const markCallMissed = useCasesStore((s) => s.markCallMissed);
  const requestHelp = useCasesStore((s) => s.requestHelp);
  const finalizeCase = useCasesStore((s) => s.finalizeCase);

  const caseData = getCaseById(caseId);
  const activities = getActivitiesForCase(caseId);
  const assignedLawyer = caseData?.assigneeId
    ? getLawyerById(caseData.assigneeId)
    : undefined;

  return {
    caseData,
    activities,
    assignedLawyer,
    assignLawyer,
    changePriority,
    changeSubject,
    markAsReceived,
    scheduleCall,
    markCallCompleted,
    markCallMissed,
    requestHelp,
    finalizeCase,
  };
}
