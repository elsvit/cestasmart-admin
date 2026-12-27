export type NutrientAmounts = Record<string, number | null> | null;

export function asNutrientAmounts(value: unknown): NutrientAmounts {
  if (!value || Array.isArray(value) || typeof value !== 'object') {
    return null;
  }

  const amounts: Record<string, number | null> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (raw === null || raw === undefined || raw === '') {
      amounts[key] = null;
      continue;
    }
    const amount = typeof raw === 'number' ? raw : Number(raw);
    amounts[key] = Number.isFinite(amount) ? amount : null;
  }

  return Object.keys(amounts).length > 0 ? amounts : null;
}

export function withTotalDissolvedSolids(
  otherElements: unknown,
  totalDissolvedSolids?: number | null,
): NutrientAmounts {
  const amounts = { ...(asNutrientAmounts(otherElements) || {}) };

  if (
    amounts.total_dissolved_solids == null &&
    typeof totalDissolvedSolids === 'number' &&
    Number.isFinite(totalDissolvedSolids)
  ) {
    amounts.total_dissolved_solids = totalDissolvedSolids;
  }

  return Object.keys(amounts).length > 0 ? amounts : null;
}

export function compactNutrientAmounts(value: unknown): Record<string, number> | null {
  const amounts = asNutrientAmounts(value);
  if (!amounts) {
    return null;
  }

  const compacted: Record<string, number> = {};
  for (const [key, amount] of Object.entries(amounts)) {
    if (typeof amount === 'number' && Number.isFinite(amount)) {
      compacted[key] = amount;
    }
  }

  return Object.keys(compacted).length > 0 ? compacted : null;
}
