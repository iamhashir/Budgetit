import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../theme';
import { ScreenShell } from './ScreenShell';
import { parseAmountCents, type Category, type Expense } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';
import { AmountInput } from '../components/expense/AmountInput';
import { NumericKeypad, nextAmount } from '../components/expense/NumericKeypad';
import { CategorySelector } from '../components/expense/CategorySelector';
import { ExpenseDatePicker, localDate } from '../components/expense/ExpenseDatePicker';
import { ExpenseNote } from '../components/expense/ExpenseNote';
import { SaveExpenseButton } from '../components/expense/SaveExpenseButton';
import { Icon, MotionPress, haptic } from '../components/expense/ExpenseUI';

export function AddScreen() {
  const { colors } = useDesignSystem();
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState(localDate);
  const [note, setNote] = useState('');
  const [keypad, setKeypad] = useState(false);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [history, setHistory] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [amountInvalid, setAmountInvalid] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const saveLock = useRef(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    expenseRepository.getAll().then(rows => { if (active.current) setExpenses(rows); })
      .catch(() => { if (active.current) setLoadError(true); })
      .finally(() => { if (active.current) setLoading(false); });
    return () => { active.current = false; if (resetTimer.current) clearTimeout(resetTimer.current); };
  }, []);
  const total = useMemo(() => expenses.reduce((sum, e) => sum + e.amountCents, 0), [expenses]);
  const locked = saving || saved;
  function openKeypad() {
    Keyboard.dismiss();
    setKeypad(true);
  }
  async function saveExpense() {
    if (saveLock.current || loading) return;
    const amountCents = parseAmountCents(amount.endsWith('.') ? amount.slice(0,-1) : amount);
    if (amountCents === null) {
      setAmountInvalid(true);
      setError('Enter a valid positive amount with up to 2 decimal places.');
      haptic('error');
      return;
    }
    saveLock.current = true;
    setSaving(true);
    setError('');
    setAmountInvalid(false);
    Keyboard.dismiss();
    try {
      const existing = await expenseRepository.getAll();
      const entry = await expenseRepository.add({ amountCents, currency: 'AED', category, date, note: note.trim() });
      if (!active.current) return;
      setExpenses([entry, ...existing]);
      setLoadError(false);
      setAmount('');
      setNote('');
      setDate(localDate());
      setSaved(true);
      haptic('success');
      AccessibilityInfo.announceForAccessibility('Expense saved');
      resetTimer.current = setTimeout(() => {
        if (active.current) setSaved(false);
        saveLock.current = false;
      }, 1300);
    } catch {
      if (active.current) { setError('Unable to save expense. Please try again.'); haptic('error'); }
      saveLock.current = false;
    } finally {
      if (active.current) setSaving(false);
    }
  }
  return <ScreenShell title="Add expense" compact>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={insets.top}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <AmountInput value={amount} onPress={openKeypad} disabled={locked} invalid={amountInvalid} />
        {amountInvalid && <Text accessibilityRole="alert" style={[styles.error, { color: colors.secondary }]}>{error}</Text>}
        <CategorySelector value={category} onChange={setCategory} disabled={locked} />
        <ExpenseDatePicker value={date} onChange={setDate} disabled={locked} />
        <ExpenseNote value={note} onChange={setNote} disabled={locked} />
        <View style={[styles.history, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
          <MotionPress label="Recent expenses" expanded={history} onPress={() => setHistory(v => !v)}>
            <View style={styles.historyHeader}>
              <Icon name="history" color={colors.primary} />
              <Text style={[styles.historyTitle, { color: colors.text }]}>Recent expenses</Text>
              <Icon name={history ? 'up' : 'down'} color={colors.mutedText} size={18} />
            </View>
          </MotionPress>
          {history && <View style={styles.historyBody}>
            {loadError ? <Text accessibilityRole="alert" style={{ color: colors.secondary }}>Unable to load saved expenses.</Text> : <>
              <Text style={[styles.total, { color: colors.primary }]}>AED {(total / 100).toFixed(2)}</Text>
              <Text style={{ color: colors.mutedText }}>Saved · {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}</Text>
              {expenses.slice(0, 5).map(expense => <View key={expense.id} style={[styles.expenseRow, { borderTopColor: colors.border }]}>
                <View style={styles.flex}><Text style={[styles.historyTitle, { color: colors.text }]}>{expense.category}</Text><Text numberOfLines={2} style={{ color: colors.mutedText }}>{expense.date}{expense.note ? ` · ${expense.note}` : ''}</Text></View>
                <Text style={[styles.expenseAmount, { color: colors.text }]}>{(expense.amountCents / 100).toFixed(2)}</Text>
              </View>)}
            </>}
          </View>}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(0, insets.bottom - 16) }]}>
        {!amountInvalid && !!error && <Text accessibilityRole="alert" style={[styles.error, { color: colors.secondary }]}>{error}</Text>}
        <SaveExpenseButton saving={saving || loading} saved={saved} onPress={saveExpense} />
      </View>
    </KeyboardAvoidingView>
    <NumericKeypad visible={keypad} value={amount} onKey={key => { setAmount(v => nextAmount(v, key)); setError(''); setAmountInvalid(false); }} onClose={() => setKeypad(false)} />
  </ScreenShell>;
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { gap: spacing.md, paddingBottom: spacing.md },
  footer: { paddingTop: spacing.sm, gap: spacing.sm },
  error: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  history: { borderWidth: 1, borderRadius: radii.md, overflow: 'hidden' },
  historyHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, gap: spacing.sm, minHeight: 52 },
  historyTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
  historyBody: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.sm },
  total: { fontSize: 25, fontWeight: '800', fontVariant: ['tabular-nums'] },
  expenseRow: { borderTopWidth: 1, flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.sm, alignItems: 'center' },
  expenseAmount: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
