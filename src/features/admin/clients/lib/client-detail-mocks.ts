import type { ApiClientDetail } from "@/shared/lib/api/types";
import { mockUsers } from "@/shared/lib/mock-data";
import type { CaseStatus, CaseSubject, Priority } from "@/shared/lib/types";
import type {
  ClientCaseHistoryMock,
  ClientDetailMockBundle,
  ClientPaymentMock,
  ClientSubscriptionSnapshotMock,
} from "@/features/admin/clients/types/client-detail";

const plans = [
  { name: "Esencial", amount: 19, billingCycle: "Mensual" },
  { name: "Proteccion Familiar", amount: 39, billingCycle: "Mensual" },
  { name: "Premium Legal", amount: 79, billingCycle: "Mensual" },
] as const;

const paymentMethods = ["Tarjeta", "Transferencia", "Pago movil"] as const;
const subjects: CaseSubject[] = ["civil", "laboral", "mercantil", "penal", "familiar", "otro"];
const statuses: CaseStatus[] = ["por_asignar", "asignado", "recibido", "en_llamada", "finalizado"];
const priorities: Priority[] = ["baja", "media", "alta"];
const lawyerNames = mockUsers.filter((user) => user.role === "abogado").map((user) => user.name);

function getSeed(value: string) {
  return value.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
}

function addDays(baseDate: Date, days: number) {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function buildPayments(seed: number): ClientPaymentMock[] {
  const baseDate = new Date("2026-03-25T09:00:00.000Z");

  return Array.from({ length: 4 }, (_, index) => {
    const amount = 19 + ((seed + index) % 3) * 20;
    const status = index === 0 ? "pending" : index === 3 ? "refunded" : "paid";

    return {
      id: `PAY-${seed}-${index + 1}`,
      concept: index === 0 ? "Renovacion de suscripcion" : `Pago mensual ${index + 1}`,
      amount,
      status,
      paidAt: addDays(baseDate, -30 * (index + 1)),
      method: paymentMethods[(seed + index) % paymentMethods.length],
      invoiceId: `FAC-${2026}${String(seed + index).padStart(4, "0")}`,
    };
  });
}

function buildCases(seed: number): ClientCaseHistoryMock[] {
  const baseDate = new Date("2026-03-25T09:00:00.000Z");

  return Array.from({ length: 3 }, (_, index) => ({
    id: `CASE-${seed}-${index + 1}`,
    subject: subjects[(seed + index) % subjects.length],
    status: statuses[(seed + index + 1) % statuses.length],
    priority: priorities[(seed + index) % priorities.length],
    createdAt: addDays(baseDate, -(12 * (index + 1) + seed % 6)),
    updatedAt: addDays(baseDate, -(5 * (index + 1))),
    lawyerName: lawyerNames[(seed + index) % lawyerNames.length] ?? "Sin asignar",
    summary: index === 0
      ? "Seguimiento de asesoria inicial y recopilacion documental."
      : index === 1
        ? "Caso en curso con coordinacion de llamada y revision de antecedentes."
        : "Historial cerrado con recomendaciones emitidas al cliente.",
  }));
}

function buildSubscriptionHistory(
  seed: number,
  subscriptionId: string,
): ClientSubscriptionSnapshotMock[] {
  const baseDate = new Date("2026-03-25T09:00:00.000Z");

  return Array.from({ length: 3 }, (_, index) => {
    const plan = plans[(seed + index) % plans.length];

    return {
      id: `${subscriptionId}-${index + 1}`,
      planName: plan.name,
      status: index === 0 ? "activa" : index === 1 ? "vencida" : "cancelada",
      startDate: addDays(baseDate, -(90 * (index + 1))),
      endDate: addDays(baseDate, -(60 * index)),
      amount: plan.amount,
      billingCycle: plan.billingCycle,
      changeType: index === 0 ? "renovacion" : index === 1 ? "upgrade" : "alta",
      invoiceId: `FAC-${2025}${String(seed + index + 20).padStart(4, "0")}`,
    };
  });
}

export function buildClientDetailMock(client: ApiClientDetail): ClientDetailMockBundle {
  const seed = getSeed(`${client.id}-${client.email}-${client.identification}`);
  const payments = buildPayments(seed);
  const subscriptionId = String(client.subscription_id ?? `SUB-${seed}`);
  const subscriptionHistory = buildSubscriptionHistory(seed, subscriptionId);
  const currentPlan = plans[seed % plans.length];

  return {
    phone: client.phone ?? `+58 4${(seed % 3) + 1}${String(1000000 + (seed % 8999999)).slice(0, 7)}`,
    code: client.code ?? "+58",
    address: client.address ?? `Av. Principal, Torre ${String.fromCharCode(65 + (seed % 5))}, Oficina ${10 + (seed % 40)}, Caracas`,
    assignedLawyer: lawyerNames[seed % lawyerNames.length] ?? "Sin asignar",
    notes: "Mock temporal hasta integrar historial de pagos, suscripciones filtradas por cliente y casos asociados desde backend.",
    totalInvested: payments.filter((payment) => payment.status === "paid").reduce((acc, payment) => acc + payment.amount, 0),
    currentSubscription: {
      id: subscriptionId,
      planName: currentPlan.name,
      status: client.subscription_id ? "activa" : "pendiente",
      startDate: addDays(new Date("2026-03-25T09:00:00.000Z"), -20),
      endDate: addDays(new Date("2026-03-25T09:00:00.000Z"), 10),
      amount: currentPlan.amount,
      billingCycle: currentPlan.billingCycle,
      changeType: "renovacion",
      invoiceId: payments[0]?.invoiceId,
    },
    payments,
    cases: buildCases(seed),
    subscriptionHistory,
  };
}