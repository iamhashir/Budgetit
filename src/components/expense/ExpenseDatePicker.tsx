import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, spacing, useDesignSystem } from '../../theme';
import { ExpenseSheet, haptic, Icon, MotionPress } from './ExpenseUI';

export function localDate(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
function fromDate(value: string): Date {
  const [y = 2026, m = 1, d = 1] = value.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}
function shiftDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}
export function ExpenseDatePicker({ value, onChange, disabled }: { value: string; onChange: (date: string) => void; disabled: boolean }) {
  const { colors } = useDesignSystem();
  const [visible, setVisible] = useState(false);
  const [month, setMonth] = useState(() => fromDate(value));
  useEffect(() => { if (visible) setMonth(fromDate(value)); }, [visible, value]);
  const today = localDate();
  const yesterday = localDate(shiftDays(new Date(), -1));
  const year = month.getFullYear(), m = month.getMonth();
  const start = new Date(year, m, 1).getDay();
  const count = new Date(year, m + 1, 0).getDate();
  const label = value === today ? 'Today' : value === yesterday ? 'Yesterday' : fromDate(value).toLocaleDateString(undefined, { weekday: 'short' });
  const choose = (date: string) => { haptic(); onChange(date); setVisible(false); };
  return <>
    <MotionPress label={`Expense date, ${value}`} onPress={() => setVisible(true)} disabled={disabled} style={[styles.row, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
      <View style={styles.rowInner}><Icon name="calendar" color={colors.primary} /><Text style={[styles.rowLabel, { color: colors.text }]}>{label}</Text><Text style={{ color: colors.mutedText }}>{fromDate(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(fromDate(value).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) })}</Text><Icon name="right" color={colors.mutedText} size={18} /></View>
    </MotionPress>
    <ExpenseSheet visible={visible} title="Expense date" onClose={() => setVisible(false)}>
      <View style={styles.quickRow}>
        {[[today, 'Today'], [yesterday, 'Yesterday']].map(([day = today, label = 'Today']) =>
          <MotionPress key={day} label={label} selected={day === value} onPress={() => choose(day)} style={[styles.quick, { backgroundColor: day === value ? colors.primarySoft : colors.surfaceGlassStrong, borderColor: colors.border }]}><Text style={[styles.quickText, { color: colors.text }]}>{label}</Text></MotionPress>)}
      </View>
      <View style={styles.monthRow}>
        <MotionPress label="Previous month" disabled={year <= 1900 && m === 0} onPress={() => setMonth(new Date(year,m-1,1))} style={styles.arrow}><Icon name="left" color={colors.text} /></MotionPress>
        <Text style={[styles.month, { color: colors.text }]}>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
        <MotionPress label="Next month" disabled={year >= 9999 && m === 11} onPress={() => setMonth(new Date(year,m+1,1))} style={styles.arrow}><Icon name="right" color={colors.text} /></MotionPress>
      </View>
      <View style={styles.calendar}>
        {['S','M','T','W','T','F','S'].map((day,i) => <Text key={i} style={[styles.weekday, { color: colors.mutedText }]}>{day}</Text>)}
        {Array.from({ length: start }, (_,i) => <View key={`empty-${i}`} style={styles.daySlot} />)}
        {Array.from({ length: count }, (_,i) => {
          const date = localDate(new Date(year,m,i+1,12));
          return <MotionPress key={date} label={date} selected={date === value} onPress={() => choose(date)} style={styles.daySlot}>
            <View style={[styles.day, { backgroundColor: date === value ? colors.primarySoft : 'transparent', borderColor: date === today ? colors.primary : 'transparent' }]}><Text style={[styles.dayText, { color: colors.text, fontWeight: date === value ? '800' : '500' }]}>{i+1}</Text></View>
          </MotionPress>;
        })}
      </View>
    </ExpenseSheet>
  </>;
}
const styles = StyleSheet.create({
  row: { minHeight: 54, borderRadius: radii.md, borderWidth: 1 },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '700' },
  quickRow: { flexDirection: 'row', gap: spacing.sm },
  quick: { flex: 1, borderWidth: 1, borderRadius: radii.md },
  quickText: { textAlign: 'center', padding: spacing.sm, fontWeight: '700' },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: spacing.sm },
  arrow: { width: 48, height: 48, alignItems: 'center' },
  month: { fontSize: 17, fontWeight: '800', flex: 1, textAlign: 'center' },
  calendar: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: '14.285%', textAlign: 'center', fontSize: 12, paddingBottom: spacing.sm },
  daySlot: { width: '14.285%', minHeight: 46 },
  day: { minHeight: 44, borderRadius: radii.sm, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  dayText: { fontSize: 15 },
});
