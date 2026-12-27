import { EStorageCondition } from '~/types/IElement';

const STORAGE_CONDITION_VALUES = new Set<string>(Object.values(EStorageCondition));

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/º|°/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const hasColdChainTemperature = (text: string): boolean => {
  const matches = text.matchAll(/(-?\d+(?:[.,]\d+)?)\s*(?:c|oc)?\s*(?:y|a|-|\/)\s*(-?\d+(?:[.,]\d+)?)/g);
  for (const match of matches) {
    const start = Number(match[1].replace(',', '.'));
    const end = Number(match[2].replace(',', '.'));
    if (Number.isFinite(start) && Number.isFinite(end) && start <= 10 && end <= 10) {
      return true;
    }
  }

  return /(?:entre|de|a)\s*[+-]?\s*[0-8]\s*(?:c|oc)\b/.test(text);
};

export const asStorageCondition = (value: unknown): EStorageCondition | null => {
  if (typeof value !== 'string') {
    return null;
  }

  const raw = value.trim();
  if (!raw) {
    return null;
  }

  if (STORAGE_CONDITION_VALUES.has(raw)) {
    return raw as EStorageCondition;
  }

  const text = normalizeText(raw);
  const frozen = /-\s*18\s*(?:c|oc)?\b|congel|ultracongel|frozen|freezer/.test(text);
  const refrigerated =
    /refriger|frigor|en frio|nevera/.test(text) || hasColdChainTemperature(text);
  const afterOpening = /una vez abiert|once opened|after opening|despues de abrir/.test(text);
  const awayFromLight = /luz|light|oscuro|dark|solares/.test(text);
  const coolDry = /fresco|seco|cool|dry/.test(text);
  const roomTemperature = /temperatura ambiente|room temperature/.test(text);

  if (frozen) {
    return EStorageCondition.FROZEN;
  }

  if (afterOpening && (coolDry || roomTemperature) && refrigerated) {
    return roomTemperature && !coolDry
      ? EStorageCondition.ROOM_TEMPERATURE_REFRIGERATE_AFTER_OPENING
      : EStorageCondition.COOL_DRY_PLACE_REFRIGERATE_AFTER_OPENING;
  }

  if (refrigerated) {
    return EStorageCondition.REFRIGERATED;
  }

  if (awayFromLight && /oscuro|dark/.test(text) && !/seco|dry/.test(text)) {
    return EStorageCondition.COOL_DARK_PLACE;
  }

  if (awayFromLight && (coolDry || roomTemperature)) {
    return EStorageCondition.COOL_DRY_PLACE_AWAY_FROM_LIGHT;
  }

  if (coolDry) {
    return EStorageCondition.COOL_DRY_PLACE;
  }

  if (roomTemperature) {
    return EStorageCondition.ROOM_TEMPERATURE;
  }

  return null;
};
