import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryItem, CalculationInput, CalculationResult } from '../types/history';
import { calculateCompoundInterest } from '../utils/compound';

const STORAGE_KEY = 'compound_calculator_history_v1';

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const migrateHistoryItem = (raw: any): HistoryItem | null => {
  if (!raw || !raw.input || !raw.result) {
    return null;
  }

  const inputRaw = raw.input as any;

  const input: CalculationInput = {
    principal: Number(inputRaw.principal ?? 0),
    ratePercent: Number(
      inputRaw.ratePercent !== undefined ? inputRaw.ratePercent : inputRaw.annualRate ?? 0,
    ),
    ratePeriodUnit: inputRaw.ratePeriodUnit ?? 'year',
    term: Number(
      inputRaw.term !== undefined
        ? inputRaw.term
        : inputRaw.years !== undefined
        ? inputRaw.years
        : 0,
    ),
    termUnit: inputRaw.termUnit ?? 'years',
    years: inputRaw.years,
    compounding: inputRaw.compounding ?? 'yearly',
    contribution: Number(inputRaw.contribution ?? 0),
  };

  const hasExtendedResult =
    raw.result.totalContributed !== undefined && raw.result.periodYieldPercent !== undefined;

  const result: CalculationResult = hasExtendedResult
    ? {
        finalAmount: Number(raw.result.finalAmount ?? 0),
        totalInterest: Number(raw.result.totalInterest ?? 0),
        totalContributed: Number(raw.result.totalContributed ?? 0),
        periodYieldPercent: Number(raw.result.periodYieldPercent ?? 0),
      }
    : calculateCompoundInterest(input);

  const item: HistoryItem = {
    id: raw.id ?? generateId(),
    timestamp: raw.timestamp ?? Date.now(),
    input,
    result,
  };

  return item;
};

export const loadHistory = async (): Promise<HistoryItem[]> => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as any[];
    const migrated = parsed
      .map((item) => migrateHistoryItem(item))
      .filter((item): item is HistoryItem => item !== null);

    if (migrated.length !== parsed.length) {
      await saveHistory(migrated);
    }

    return migrated;
  } catch {
    return [];
  }
};

export const saveHistory = async (items: HistoryItem[]): Promise<void> => {
  try {
    const serialized = JSON.stringify(items);
    await AsyncStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // ignore for now
  }
};

export const addHistoryItem = async (
  input: CalculationInput,
  result: CalculationResult,
): Promise<HistoryItem[]> => {
  const existing = await loadHistory();
  const newItem: HistoryItem = {
    id: generateId(),
    timestamp: Date.now(),
    input,
    result,
  };
  const updated = [newItem, ...existing].slice(0, 100);
  await saveHistory(updated);
  return updated;
};

export const clearHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
};

export const removeHistoryItem = async (id: string): Promise<HistoryItem[]> => {
  const existing = await loadHistory();
  const updated = existing.filter((item) => item.id !== id);
  await saveHistory(updated);
  return updated;
};
