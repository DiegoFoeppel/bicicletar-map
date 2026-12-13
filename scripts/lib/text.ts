/** Texto sem espaços sobrando; vazio e "-" viram null. */
export function cleanText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  return text === "" || text === "-" ? null : text;
}

/** Minúsculas e sem acentos, para comparar grafias diferentes. */
export function fold(value: unknown): string {
  return (cleanText(value) ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Aceita número ou texto com vírgula ou ponto decimal. */
export function parseNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = cleanText(value)?.replace(",", ".");
  if (!text) return null;
  const number = Number(text);
  return Number.isFinite(number) ? number : null;
}

/** Converte "dd/mm/aaaa" ou ISO para "aaaa-mm-dd". */
export function parseDate(value: unknown): string | null {
  const text = cleanText(value);
  if (!text) return null;
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (br) return `${br[3]}-${br[2]}-${br[1]}`;
  return text.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? null;
}

export function splitList(value: unknown): string[] {
  return (cleanText(value) ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
