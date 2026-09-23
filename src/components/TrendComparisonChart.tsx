import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { PeriodTotal } from '@/utils/aggregate';

interface TrendComparisonChartProps {
  data: PeriodTotal[];
}

function getNiceCeiling(val: number): number {
  if (val <= 0) return 100000;
  const exp = Math.floor(Math.log10(val));
  const factor = Math.pow(10, exp);
  const leading = val / factor;
  let niceLeading = 1;
  if (leading > 5) niceLeading = 10;
  else if (leading > 2) niceLeading = 5;
  else if (leading > 1) niceLeading = 2;
  return niceLeading * factor;
}

function formatCompactY(val: number): string {
  if (val <= 0) return '0';
  if (val >= 1_000_000_000) {
    const b = val / 1_000_000_000;
    return `${b % 1 === 0 ? b : b.toFixed(1)}M`;
  }
  if (val >= 1_000_000) {
    const jt = val / 1_000_000;
    return `${jt % 1 === 0 ? jt : jt.toFixed(1)}jt`;
  }
  if (val >= 1_000) {
    const rb = val / 1_000;
    return `${rb % 1 === 0 ? rb : rb.toFixed(1)}rb`;
  }
  return `${val}`;
}

export default function TrendComparisonChart({ data }: TrendComparisonChartProps) {
  const colors = useTheme();
  const t = useT();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const maxVal = useMemo(() => {
    let max = 0;
    for (const d of data) {
      if (d.income > max) max = d.income;
      if (d.expense > max) max = d.expense;
    }
    return max;
  }, [data]);

  const ceiling = useMemo(() => getNiceCeiling(maxVal), [maxVal]);
  const activeIndex =
    selectedIndex !== null && selectedIndex >= 0 && selectedIndex < data.length
      ? selectedIndex
      : data.length - 1;
  const activeItem = data[activeIndex] ?? { label: '-', income: 0, expense: 0 };
  const netDiff = activeItem.income - activeItem.expense;

  const barWidth = data.length <= 5 ? 13 : data.length === 6 ? 11 : 9;
  const chartHeight = 135;

  return (
    <View style={styles.container}>
      {/* Header with Title and Legend */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('trend')}</Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>{t('income')}</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.danger }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>{t('expense')}</Text>
          </View>
        </View>
      </View>

      {/* Selected Item Breakdown Banner */}
      <View
        style={[
          styles.detailBanner,
          { backgroundColor: colors.chipBg, borderColor: colors.border },
        ]}
      >
        <View style={styles.detailHeader}>
          <Text style={[styles.detailPeriod, { color: colors.text }]}>{activeItem.label}</Text>
          <Text
            style={[
              styles.detailNet,
              { color: netDiff >= 0 ? colors.success : colors.danger },
            ]}
          >
            {netDiff >= 0 ? 'Surplus ' : 'Defisit '}
            Rp {Math.abs(netDiff).toLocaleString('id-ID')}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={[styles.detailItemText, { color: colors.success }]}>
            +{t('income')}: Rp {activeItem.income.toLocaleString('id-ID')}
          </Text>
          <Text style={[styles.detailDivider, { color: colors.border }]}>|</Text>
          <Text style={[styles.detailItemText, { color: colors.danger }]}>
            -{t('expense')}: Rp {activeItem.expense.toLocaleString('id-ID')}
          </Text>
        </View>
      </View>

      {/* Chart Grid & Bars */}
      <View style={[styles.chartArea, { height: chartHeight }]}>
        {/* Y Axis Labels */}
        <View style={styles.yAxisLabels}>
          <Text style={[styles.yAxisText, { color: colors.textSecondary }]}>
            {formatCompactY(ceiling)}
          </Text>
          <Text style={[styles.yAxisText, { color: colors.textSecondary }]}>
            {formatCompactY(ceiling / 2)}
          </Text>
          <Text style={[styles.yAxisText, { color: colors.textSecondary }]}>0</Text>
        </View>

        {/* Grid Background Lines */}
        <View style={styles.gridContainer}>
          <View style={[styles.gridLine, { borderColor: colors.border }]} />
          <View style={[styles.gridLine, { borderColor: colors.border }]} />
          <View
            style={[
              styles.gridLine,
              styles.gridLineBottom,
              { borderColor: colors.border },
            ]}
          />
        </View>

        {/* Bars Columns */}
        <View style={styles.barsContainer}>
          {data.map((item, index) => {
            const isSelected = index === activeIndex;
            const incomeHeight =
              ceiling > 0
                ? Math.max((item.income / ceiling) * chartHeight, item.income > 0 ? 4 : 0)
                : 0;
            const expenseHeight =
              ceiling > 0
                ? Math.max((item.expense / ceiling) * chartHeight, item.expense > 0 ? 4 : 0)
                : 0;

            return (
              <TouchableOpacity
                key={`${item.label}-${index}`}
                style={[
                  styles.barColumn,
                  isSelected && [styles.barColumnActive, { backgroundColor: colors.border + '33' }],
                ]}
                onPress={() => setSelectedIndex(index)}
                activeOpacity={0.7}
              >
                <View style={styles.pairRow}>
                  {/* Income bar (green) */}
                  <View
                    style={[
                      styles.bar,
                      {
                        width: barWidth,
                        height: incomeHeight,
                        backgroundColor: colors.success,
                      },
                    ]}
                  />
                  {/* Expense bar (red) */}
                  <View
                    style={[
                      styles.bar,
                      {
                        width: barWidth,
                        height: expenseHeight,
                        backgroundColor: colors.danger,
                      },
                    ]}
                  />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* X Axis Labels */}
      <View style={styles.xAxisRow}>
        <View style={styles.yAxisSpacer} />
        <View style={styles.xAxisLabels}>
          {data.map((item, index) => {
            const isSelected = index === activeIndex;
            return (
              <TouchableOpacity
                key={`label-${item.label}-${index}`}
                style={styles.xAxisLabelCol}
                onPress={() => setSelectedIndex(index)}
                activeOpacity={0.7}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.xAxisText,
                    { color: isSelected ? colors.primary : colors.textSecondary },
                    isSelected && styles.xAxisTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
  },
  detailBanner: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailPeriod: {
    fontSize: 13,
    fontWeight: '700',
  },
  detailNet: {
    fontSize: 13,
    fontWeight: '700',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailItemText: {
    fontSize: 12,
    fontWeight: '600',
  },
  detailDivider: {
    fontSize: 12,
    opacity: 0.5,
  },
  chartArea: {
    flexDirection: 'row',
    position: 'relative',
    width: '100%',
  },
  yAxisLabels: {
    width: 36,
    height: '100%',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 2,
  },
  yAxisText: {
    fontSize: 10,
    fontWeight: '500',
  },
  gridContainer: {
    position: 'absolute',
    left: 36,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  gridLine: {
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    opacity: 0.25,
    width: '100%',
  },
  gridLineBottom: {
    borderStyle: 'solid',
    opacity: 0.4,
  },
  barsContainer: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  barColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 2,
    borderRadius: 6,
  },
  barColumnActive: {
    borderRadius: 6,
  },
  pairRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  bar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  xAxisRow: {
    flexDirection: 'row',
    marginTop: 8,
    width: '100%',
  },
  yAxisSpacer: {
    width: 36,
  },
  xAxisLabels: {
    flex: 1,
    flexDirection: 'row',
  },
  xAxisLabelCol: {
    flex: 1,
    alignItems: 'center',
  },
  xAxisText: {
    fontSize: 10,
    fontWeight: '500',
    textAlign: 'center',
  },
  xAxisTextActive: {
    fontWeight: '700',
  },
});
