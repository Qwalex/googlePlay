import React, { FC, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';
import { TextField } from '../components/TextField';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { CalculationInput, CompoundingFrequency, RatePeriodUnit, TermUnit } from '../types/history';
import { calculateCompoundInterest, buildCompoundTimeline, TimelinePoint } from '../utils/compound';
import { addHistoryItem } from '../storage/historyStorage';

const formatNumber = (value: number): string => {
  return value.toLocaleString('ru-RU', {
    maximumFractionDigits: 2,
  });
};

const formatPercent = (value: number): string => {
  return value.toLocaleString('ru-RU', {
    maximumFractionDigits: 2,
  });
};

export const CalculatorScreen: FC = () => {
  const scrollRef = useRef<ScrollView | null>(null);

  const [principal, setPrincipal] = useState('100');
  const [ratePercent, setRatePercent] = useState('22');
  const [ratePeriodUnit, setRatePeriodUnit] = useState<RatePeriodUnit>('year');
  const [term, setTerm] = useState('1');
  const [termUnit, setTermUnit] = useState<TermUnit>('years');
  const [contribution, setContribution] = useState('0');
  const [compounding, setCompounding] = useState<CompoundingFrequency>('yearly');

  const [finalAmount, setFinalAmount] = useState<number | null>(null);
  const [totalInterest, setTotalInterest] = useState<number | null>(null);
  const [totalContributed, setTotalContributed] = useState<number | null>(null);
  const [periodYieldPercent, setPeriodYieldPercent] = useState<number | null>(null);
  const [timeline, setTimeline] = useState<TimelinePoint[]>([]);

  const isValid = (): boolean => {
    const p = Number(principal);
    const r = Number(ratePercent);
    const y = Number(term);
    const c = Number(contribution);

    if (Number.isNaN(p) || Number.isNaN(r) || Number.isNaN(y) || Number.isNaN(c)) {
      return false;
    }

    if (p <= 0 || r <= 0 || y <= 0) {
      return false;
    }

    if (c < 0) {
      return false;
    }

    return true;
  };

  const handleCalculate = async (): Promise<void> => {
    if (!isValid()) {
      return;
    }

    const input: CalculationInput = {
      principal: Number(principal),
      ratePercent: Number(ratePercent),
      ratePeriodUnit,
      term: Number(term),
      termUnit,
      compounding,
      contribution: Number(contribution),
    };

    const result = calculateCompoundInterest(input);
    setFinalAmount(result.finalAmount);
    setTotalInterest(result.totalInterest);
    setTotalContributed(result.totalContributed);
    setPeriodYieldPercent(result.periodYieldPercent);
    setTimeline(buildCompoundTimeline(input));
    await addHistoryItem(input, result);
    if (scrollRef.current) {
      scrollRef.current.scrollToEnd({ animated: true });
    }
  };

  return (
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <TextField
          label="Сумма"
          value={principal}
          onChangeText={setPrincipal}
          placeholder="Например, 100000"
          keyboardType="numeric"
        />
        <TextField
          label="Ставка за период, %"
          value={ratePercent}
          onChangeText={setRatePercent}
          placeholder="Например, 1"
          keyboardType="numeric"
        />
        <View style={styles.segmentRow}>
          <Text style={styles.segmentLabel}>Период ставки</Text>
          <View style={styles.segmentGroup}>
            {(
              [
                ['day', 'День'],
                ['month', 'Месяц'],
                ['year', 'Год'],
              ] as [RatePeriodUnit, string][]
            ).map(([value, label]) => {
              const active = ratePeriodUnit === value;
              return (
                <Text
                  key={value}
                  style={[styles.segmentItem, active ? styles.segmentItemActive : undefined]}
                  onPress={(): void => setRatePeriodUnit(value)}
                >
                  {label}
                </Text>
              );
            })}
          </View>
        </View>
        <TextField
          label="Срок"
          value={term}
          onChangeText={setTerm}
          placeholder="Например, 5"
          keyboardType="numeric"
        />
        <View style={styles.segmentRow}>
          <Text style={styles.segmentLabel}>Единица срока</Text>
          <View style={styles.segmentGroup}>
            {(
              [
                ['days', 'Дни'],
                ['months', 'Месяцы'],
                ['years', 'Годы'],
              ] as [TermUnit, string][]
            ).map(([value, label]) => {
              const active = termUnit === value;
              return (
                <Text
                  key={value}
                  style={[styles.segmentItem, active ? styles.segmentItemActive : undefined]}
                  onPress={(): void => setTermUnit(value)}
                >
                  {label}
                </Text>
              );
            })}
          </View>
        </View>
        <TextField
          label="Взнос за период (опционально)"
          value={contribution}
          onChangeText={setContribution}
          placeholder="Например, 5000"
          keyboardType="numeric"
        />

        <View style={styles.segmentRow}>
          <Text style={styles.segmentLabel}>Частота капитализации</Text>
          <View style={styles.segmentGroup}>
            {(
              [
                ['daily', 'День'],
                ['monthly', 'Мес'],
                ['yearly', 'Год'],
              ] as [CompoundingFrequency, string][]
            ).map(([value, label]) => {
              const active = compounding === value;
              return (
                <Text
                  key={value}
                  style={[styles.segmentItem, active ? styles.segmentItemActive : undefined]}
                  onPress={(): void => setCompounding(value)}
                >
                  {label}
                </Text>
              );
            })}
          </View>
        </View>

        <PrimaryButton title="Рассчитать" onPress={handleCalculate} disabled={!isValid()} />
      </View>

      {finalAmount !== null &&
        totalInterest !== null &&
        totalContributed !== null &&
        periodYieldPercent !== null && (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Итоговая сумма</Text>
          <Text style={styles.resultValue}>{formatNumber(finalAmount)} ₽</Text>
          <View style={styles.resultRow}>
            <Text style={styles.resultSecondaryLabel}>Начальная сумма</Text>
            <Text style={styles.resultSecondaryValue}>{formatNumber(Number(principal))} ₽</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultSecondaryLabel}>Всего внесения</Text>
            <Text style={styles.resultSecondaryValue}>
              {formatNumber(totalContributed)} ₽
            </Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultSecondaryLabel}>Заработанные проценты</Text>
            <Text style={styles.resultSecondaryValue}>{formatNumber(totalInterest)} ₽</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultSecondaryLabel}>Доходность за период</Text>
            <Text style={styles.resultSecondaryValue}>
              {formatPercent(periodYieldPercent)}
              %
            </Text>
          </View>
        </View>
      )}
      {/* {timeline.length > 1 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>График роста суммы</Text>
          <Svg viewBox="0 0 100 100" style={styles.chart}>
            <Polyline
              points={timeline
                .map((point, index) => {
                  const maxAmount =
                    Math.max(...timeline.map((p) => p.amount)) || point.amount || 1;
                  const x =
                    timeline.length === 1
                      ? 0
                      : (index / (timeline.length - 1)) * 100;
                  const y = 100 - (point.amount / maxAmount) * 100;
                  return `${x},${y}`;
                })
                .join(' ')}
              fill="none"
              stroke={colors.primary}
              strokeWidth={1.5}
            />
          </Svg>
        </View>
      )} */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  card: {
    marginTop: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  segmentRow: {
    marginBottom: spacing.lg,
  },
  segmentLabel: {
    marginBottom: spacing.xs,
    color: colors.textSecondary,
    fontSize: 13,
  },
  segmentGroup: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    padding: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentItem: {
    flex: 1,
    textAlign: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 999,
    fontSize: 13,
    color: colors.textSecondary,
  },
  segmentItemActive: {
    backgroundColor: colors.primary,
    color: '#FFFFFF',
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  resultValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  resultSecondaryLabel: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  resultSecondaryValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '500',
  },
  chartCard: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartTitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  chart: {
    width: '100%',
    height: 180,
  },
});



