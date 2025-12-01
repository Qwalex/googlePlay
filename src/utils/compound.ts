import {
  CalculationInput,
  CalculationResult,
  CompoundingFrequency,
  RatePeriodUnit,
  TermUnit,
} from '../types/history';

const getPeriodsPerYear = (frequency: CompoundingFrequency): number => {
  if (frequency === 'daily') {
    return 365;
  }
  if (frequency === 'monthly') {
    return 12;
  }
  if (frequency === 'quarterly') {
    return 4;
  }
  return 1;
};

const getRatePeriodsPerYear = (unit: RatePeriodUnit): number => {
  if (unit === 'day') {
    return 365;
  }
  if (unit === 'month') {
    return 12;
  }
  return 1;
};

const getYearsFromTerm = (term: number, unit: TermUnit): number => {
  if (unit === 'days') {
    return term / 365;
  }
  if (unit === 'months') {
    return term / 12;
  }
  return term;
};

export const calculateCompoundInterest = (input: CalculationInput): CalculationResult => {
  const principal = input.principal;
  const ratePercent = input.ratePercent;
  const ratePeriodUnit: RatePeriodUnit = input.ratePeriodUnit ?? 'year';
  const termUnit: TermUnit = input.termUnit ?? 'years';
  const rawTerm = input.term ?? input.years ?? 0;
  const compounding = input.compounding;
  const contribution = input.contribution;

  const compoundingPeriodsPerYear = getPeriodsPerYear(compounding);
  const years = getYearsFromTerm(rawTerm, termUnit);
  const totalPeriods = years * compoundingPeriodsPerYear;

  const ratePeriodsPerYear = getRatePeriodsPerYear(ratePeriodUnit);
  const ratePerGivenPeriod = ratePercent / 100;
  const effectiveAnnualRate = (1 + ratePerGivenPeriod) ** ratePeriodsPerYear - 1;
  const ratePerPeriod = (1 + effectiveAnnualRate) ** (1 / compoundingPeriodsPerYear) - 1;

  let amount = principal;

  for (let i = 0; i < totalPeriods; i += 1) {
    amount *= 1 + ratePerPeriod;
    if (contribution > 0) {
      amount += contribution;
    }
  }

  const totalContributed = principal + contribution * totalPeriods;
  const totalInterest = amount - totalContributed;
  const periodYieldPercent =
    totalContributed > 0 ? (totalInterest / totalContributed) * 100 : 0;

  return {
    finalAmount: amount,
    totalInterest,
    totalContributed,
    periodYieldPercent,
  };
};

export type TimelinePoint = {
  periodIndex: number;
  amount: number;
};

export const buildCompoundTimeline = (
  input: CalculationInput,
  maxPoints: number = 60,
): TimelinePoint[] => {
  const principal = input.principal;
  const ratePercent = input.ratePercent;
  const ratePeriodUnit: RatePeriodUnit = input.ratePeriodUnit ?? 'year';
  const termUnit: TermUnit = input.termUnit ?? 'years';
  const rawTerm = input.term ?? input.years ?? 0;
  const compounding = input.compounding;
  const contribution = input.contribution;

  const compoundingPeriodsPerYear = getPeriodsPerYear(compounding);
  const years = getYearsFromTerm(rawTerm, termUnit);
  const totalPeriods = years * compoundingPeriodsPerYear;

  const ratePeriodsPerYear = getRatePeriodsPerYear(ratePeriodUnit);
  const ratePerGivenPeriod = ratePercent / 100;
  const effectiveAnnualRate = (1 + ratePerGivenPeriod) ** ratePeriodsPerYear - 1;
  const ratePerPeriod = (1 + effectiveAnnualRate) ** (1 / compoundingPeriodsPerYear) - 1;

  const points: TimelinePoint[] = [];
  let amount = principal;

  const integerPeriods = Math.max(1, Math.floor(totalPeriods));
  const step = Math.max(1, Math.floor(integerPeriods / maxPoints));

  points.push({ periodIndex: 0, amount });

  for (let i = 1; i <= integerPeriods; i += 1) {
    amount *= 1 + ratePerPeriod;
    if (contribution > 0) {
      amount += contribution;
    }

    if (i % step === 0 || i === integerPeriods) {
      points.push({ periodIndex: i, amount });
    }
  }

  return points;
};


