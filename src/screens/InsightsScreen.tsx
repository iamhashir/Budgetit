import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { radii, spacing, useDesignSystem } from '../theme';
import { LiquidPressable, LoadingSkeleton } from '../ui/motion';
import { currentMonth, formatAED, monthLabel, shiftMonth } from '../services/spending';
import { useMonthlySpending } from '../hooks/useMonthlySpending';
import { useInitialCloudPending } from '../convex/ConvexClientProvider';
import { MonthSelector } from '../components/home/MonthSelector';
import { SpendingHero } from '../components/home/SpendingHero';
import { CategoryBreakdown } from '../components/home/CategoryBreakdown';
import type { RootStackParamList, RootTabParamList } from '../navigation/types';
import { ScreenShell } from './ScreenShell';

function Metric({ label, value }: { label: string; value: string }) {
  const { colors } = useDesignSystem();
  return <View style={[styles.metric, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
    <Text style={[styles.muted, { color: colors.mutedText }]}>{label}</Text>
    <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
  </View>;
}

export function InsightsScreen({ navigation }: BottomTabScreenProps<RootTabParamList, 'Insights'>) {
  const { colors } = useDesignSystem();
  const [period, setPeriod] = useState(currentMonth);
  const previous = shiftMonth(period, -1);
  const canCompare = period.year !== previous.year || period.month !== previous.month;
  const current = useMonthlySpending(period);
  const prior = useMonthlySpending(previous);
  const initialCloudPending = useInitialCloudPending();
  const root = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { summary } = current;
  const difference = summary.total - prior.summary.total;
  const max = Math.max(1, summary.total, prior.summary.total);
  const top = summary.categories.find(item => item.cents > 0);
  const refresh = () => { current.refresh(); if (canCompare) prior.refresh(); };
  const comparisonReady = canCompare && !prior.loading && !prior.error;
  const comparisonLabel = difference === 0 ? 'No change' : formatAED(Math.abs(difference)) + (difference > 0 ? ' more' : ' less');

  return <ScreenShell title="Insights" compact>
    <ScrollView style={styles.flex} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={current.refreshing || (canCompare && prior.refreshing)} onRefresh={refresh} tintColor={colors.primary} colors={[colors.primary]}/>}>
      <MonthSelector period={period} onChange={setPeriod} onDay={(next, day) => { setPeriod(next); root?.navigate('Transactions', { period: next, category: null, day }); }}/>
      {initialCloudPending && <Text accessibilityLiveRegion="polite" style={[styles.muted, { color: colors.mutedText }]}>Local data · Sync pending</Text>}
      {current.loading ? <LoadingSkeleton/> : current.error ?
        <LiquidPressable profile="standard" accessibilityRole="button" onPress={refresh} style={[styles.card, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
          <Text accessibilityRole="alert" style={{ color: colors.text }}>Unable to load spending insights. Try again.</Text>
        </LiquidPressable> : <>
        <SpendingHero total={summary.total} daily={summary.daily} period={period}/>
        <View style={[styles.card, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
          <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>Month comparison</Text>
          {!canCompare ? <Text style={{ color: colors.mutedText }}>No earlier month available.</Text> : prior.loading ?
            <Text style={{ color: colors.mutedText }}>Loading previous month…</Text> : prior.error ?
            <LiquidPressable profile="subtle" accessibilityRole="button" onPress={prior.refresh}><Text style={{ color: colors.primary }}>Unable to load previous month · Retry</Text></LiquidPressable> : comparisonReady && <>
              <Text style={[styles.metricValue, { color: colors.text }]}>{comparisonLabel}</Text>
              <Text style={[styles.muted, { color: colors.mutedText }]}>Compared with the full previous calendar month</Text>
              {[{ label: monthLabel(period), total: summary.total }, { label: monthLabel(previous), total: prior.summary.total }].map((item, index) =>
                <View key={index} style={styles.barGroup}>
                  <View style={styles.barLabel}>
                    <Text style={[styles.muted, { color: colors.mutedText, flex: 1 }]}>{item.label}</Text>
                    <Text style={{ color: colors.text, fontWeight: '700' }}>{formatAED(item.total)}</Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.primarySoft }]}>
                    <View style={{ width: `${100 * item.total / max}%`, height: '100%', borderRadius: radii.pill, backgroundColor: index === 0 ? colors.primary : colors.mutedText }}/>
                  </View>
                </View>)}
            </>}
        </View>
        <View style={styles.metrics}>
          <Metric label="Expenses" value={String(summary.count)}/>
          <Metric label="Average expense" value={formatAED(summary.count ? Math.round(summary.total / summary.count) : 0)}/>
          <Metric label="Spending days" value={String(summary.daily.filter(value => value > 0).length)}/>
          <Metric label="Top category" value={top?.category ?? '—'}/>
        </View>
        {summary.count > 0 ? <CategoryBreakdown categories={summary.categories} selected={null}
          onSelect={category => root?.navigate('Transactions', { period, category })}/> :
          <View style={[styles.card, styles.empty, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
            <Ionicons name="bar-chart-outline" size={30} color={colors.primary}/>
            <Text style={{ color: colors.mutedText, textAlign: 'center' }}>No expenses in this month.</Text>
          </View>}
      </>}
    </ScrollView>
  </ScreenShell>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: spacing.md, paddingBottom: spacing.lg },
  card: { borderWidth: 1, borderRadius: radii.lg, padding: spacing.md, gap: spacing.sm },
  heading: { fontSize: 17, fontWeight: '800' },
  muted: { fontSize: 13, fontWeight: '500' },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metric: { flexGrow: 1, flexBasis: '45%', minWidth: 0, borderWidth: 1, borderRadius: radii.lg, padding: spacing.md, gap: spacing.xs },
  metricValue: { fontSize: 19, fontWeight: '800', fontVariant: ['tabular-nums'] },
  barGroup: { gap: spacing.xs },
  barLabel: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.xs },
  track: { height: 8, borderRadius: radii.pill, overflow: 'hidden' },
  empty: { alignItems: 'center' },
});
