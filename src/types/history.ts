export type CompoundingFrequency = 'daily' | 'monthly' | 'quarterly' | 'yearly';

export type TermUnit = 'days' | 'months' | 'years';

export type RatePeriodUnit = 'day' | 'month' | 'year';

export type CalculationInput = {
  /**
   * Сумма.
   */
  principal: number;
  /**
   * Ставка за период (в процентах).
   */
  ratePercent: number;
  /**
   * Период для ставки (день / месяц / год).
   */
  ratePeriodUnit: RatePeriodUnit;
  /**
   * Срок (число).
   */
  term: number;
  /**
   * Единица срока (дни / месяцы / годы).
   */
  termUnit: TermUnit;
  /**
   * Поле для обратной совместимости со старыми записями истории.
   */
  years?: number;
  /**
   * Частота капитализации.
   */
  compounding: CompoundingFrequency;
  /**
   * Взнос за период капитализации.
   */
  contribution: number;
};

export type CalculationResult = {
  finalAmount: number;
  totalInterest: number;
  totalContributed: number;
  /**
   * Фактическая доходность за весь период, %.
   */
  periodYieldPercent: number;
};

export type HistoryItem = {
  id: string;
  timestamp: number;
  input: CalculationInput;
  result: CalculationResult;
};
