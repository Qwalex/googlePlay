import React, { FC, useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { HistoryItem, RatePeriodUnit, TermUnit } from '../types/history';
import { clearHistory, loadHistory, removeHistoryItem } from '../storage/historyStorage';

const formatNumber = (value: number): string => {
  return value.toLocaleString('ru-RU', {
    maximumFractionDigits: 2,
  });
};

const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatTerm = (value: number, unit: TermUnit): string => {
  if (unit === 'days') {
    return `${value} дн.`;
  }
  if (unit === 'months') {
    return `${value} мес.`;
  }
  return `${value} лет`;
};

const formatRatePeriod = (unit: RatePeriodUnit): string => {
  if (unit === 'day') {
    return 'в день';
  }
  if (unit === 'month') {
    return 'в месяц';
  }
  return 'в год';
};

export const HistoryScreen: FC = () => {
  const [items, setItems] = useState<HistoryItem[]>([]);

  const load = async (): Promise<void> => {
    const data = await loadHistory();
    setItems(data);
  };

  useEffect(() => {
    void load();
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, []),
  );

  const handleClear = async (): Promise<void> => {
    await clearHistory();
    setItems([]);
  };

  const handleDeleteItem = async (id: string): Promise<void> => {
    const updated = await removeHistoryItem(id);
    setItems(updated);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>История расчетов</Text>
        {items.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <Text style={styles.clearText}>Очистить</Text>
          </TouchableOpacity>
        )}
      </View>
      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Пока пусто</Text>
          <Text style={styles.emptyText}>
            Посчитай первые сложные проценты в разделе «Калькулятор», и результаты появятся здесь.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const { input, result } = item;
            const termValue = input.term ?? input.years ?? 0;
            const termUnit: TermUnit = input.termUnit ?? 'years';
            const ratePeriodUnit: RatePeriodUnit = input.ratePeriodUnit ?? 'year';
            return (
              <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>{formatNumber(result.finalAmount)} ₽</Text>
                    <Text style={styles.cardSubtitle}>{formatDate(item.timestamp)}</Text>
                  </View>
                  <TouchableOpacity onPress={(): Promise<void> => handleDeleteItem(item.id)}>
                    <Text style={styles.deleteText}>Удалить</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Начальная сумма</Text>
                  <Text style={styles.value}>{formatNumber(input.principal)} ₽</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Ставка за период</Text>
                  <Text style={styles.value}>
                    {input.ratePercent}% {formatRatePeriod(ratePeriodUnit)}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Срок</Text>
                  <Text style={styles.value}>{formatTerm(termValue, termUnit)}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Взнос за период</Text>
                  <Text style={styles.value}>
                    {input.contribution > 0 ? `${formatNumber(input.contribution)} ₽` : '—'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Доходность за период</Text>
                  <Text style={styles.value}>{`${formatNumber(result.periodYieldPercent)} %`}</Text>
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  clearText: {
    fontSize: 13,
    color: colors.danger,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: spacing.sm,
    color: colors.text,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  list: {
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  cardHeader: {
    marginRight: spacing.md,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  label: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  value: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '500',
  },
  deleteText: {
    fontSize: 13,
    color: colors.danger,
  },
});



