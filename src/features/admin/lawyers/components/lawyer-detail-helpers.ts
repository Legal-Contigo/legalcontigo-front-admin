import type { ApiLawyerDetail } from "@/shared/lib/api/types";

const AVATAR_COLORS = [
  { bg: "#4FC3F7", text: "#ffffff" },
  { bg: "#F06292", text: "#ffffff" },
  { bg: "#FFD54F", text: "#5D4037" },
  { bg: "#81C784", text: "#ffffff" },
  { bg: "#FF8A65", text: "#ffffff" },
  { bg: "#BA68C8", text: "#ffffff" },
  { bg: "#4DB6AC", text: "#ffffff" },
  { bg: "#E57373", text: "#ffffff" },
  { bg: "#64B5F6", text: "#ffffff" },
  { bg: "#AED581", text: "#ffffff" },
  { bg: "#FFB74D", text: "#ffffff" },
  { bg: "#9575CD", text: "#ffffff" },
] as const;

export function getAvatarColor(name: string) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = name.charCodeAt(index) + ((hash << 5) - hash);
  }

  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function getInitials(lawyer: Pick<ApiLawyerDetail, "name" | "last_name">) {
  return `${lawyer.name?.[0] ?? ""}${lawyer.last_name?.[0] ?? ""}`.toUpperCase();
}

export function getFullName(lawyer: Pick<ApiLawyerDetail, "name" | "second_name" | "last_name" | "second_last_name">) {
  return [lawyer.name, lawyer.second_name, lawyer.last_name, lawyer.second_last_name]
    .filter(Boolean)
    .join(" ");
}

export function getGenderLabel(gender: string) {
  const map: Record<string, string> = {
    M: "Masculino",
    F: "Femenino",
    O: "Otro",
  };

  return map[gender] ?? gender;
}

export function getDocTypeLabel(type: string) {
  const map: Record<string, string> = {
    V: "Venezolano",
    E: "Extranjero",
    J: "Jurídico",
    G: "Gubernamental",
    P: "Pasaporte",
  };

  return map[type] ?? type;
}

export function isLawyerActive(isActive: string) {
  return isActive === "1" || isActive === "true";
}