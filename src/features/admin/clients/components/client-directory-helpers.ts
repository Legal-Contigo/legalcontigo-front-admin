import type { ApiClient } from "@/shared/lib/api/types";

// ─── Avatar colours ───────────────────────────────────────────────────────────

export const AVATAR_COLORS = [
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
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function getInitials(client: ApiClient) {
  const first = client.name?.[0] ?? "";
  const last = client.last_name?.[0] ?? "";
  return (first + last).toUpperCase();
}

export function getFullName(client: ApiClient) {
  return [client.name, client.second_name, client.last_name, client.second_last_name]
    .filter(Boolean)
    .join(" ");
}

export function getGenderLabel(g: string) {
  const map: Record<string, string> = { M: "Masculino", F: "Femenino", O: "Otro" };
  return map[g] ?? g;
}

export function getDocTypeLabel(t: string) {
  const map: Record<string, string> = {
    V: "Venezolano",
    E: "Extranjero",
    J: "Jurídico",
    G: "Gubernamental",
    P: "Pasaporte",
  };
  return map[t] ?? t;
}

/** Group clients alphabetically by last_name first letter */
export function groupByAlphabet(clients: ApiClient[]) {
  const groups = new Map<string, ApiClient[]>();
  for (const c of clients) {
    const letter = (c.last_name?.[0] ?? c.name?.[0] ?? "#").toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(c);
  }
  const sorted = new Map(
    [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([letter, items]) => [
        letter,
        items.sort((a, b) =>
          (a.last_name ?? a.name).localeCompare(b.last_name ?? b.name),
        ),
      ]),
  );
  return sorted;
}

/** Quick alphabet jump letters from grouped data */
export function getAlphabetLetters(groups: Map<string, ApiClient[]>) {
  const all = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const active = new Set(groups.keys());
  return all.map((l) => ({ letter: l, active: active.has(l) }));
}
