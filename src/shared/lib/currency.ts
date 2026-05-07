type NumericValue = number | string | null | undefined;

interface FormatNumberOptions {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}

function toFiniteNumber(value: NumericValue) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function formatLocalizedNumber(value: number, options: FormatNumberOptions = {}) {
  const maximumFractionDigits = options.maximumFractionDigits ?? 2;
  const minimumFractionDigits = options.minimumFractionDigits ?? Math.min(2, maximumFractionDigits);

  return new Intl.NumberFormat("es-VE", {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value);
}

export function formatBsCurrency(value: NumericValue, options?: FormatNumberOptions) {
  const parsed = toFiniteNumber(value);

  if (parsed === null) {
    return "—";
  }

  return `Bs. ${formatLocalizedNumber(parsed, options)}`;
}

export function formatExchangeRate(value: NumericValue, options?: FormatNumberOptions) {
  const parsed = toFiniteNumber(value);

  if (parsed === null) {
    return "—";
  }

  return `${formatLocalizedNumber(parsed, options)} Bs/USD`;
}