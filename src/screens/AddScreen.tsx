import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { radii, spacing, useDesignSystem } from '../theme';
import { ScreenShell } from './ScreenShell';

import { CATEGORIES, type Category, type Expense, parseAmountCents } from '../database/schema';
import { expenseRepository } from '../repositories/expenseRepository';

function todayLocal(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year = 0, month = 0, day = 0] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    year >= 1900 &&
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function AddScreen() {
  const { colors } = useDesignSystem();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState(todayLocal);
  const [note, setNote] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);

  useEffect(() => {
    let active = true;
    expenseRepository.getAll().then((rows) => {
      if (active) setExpenses(rows);
    }).catch(() => {
      if (active) setError('Unable to load saved expenses. Reopen the app to retry.');
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amountCents, 0),
    [expenses],
  );

  async function addExpense() {
    if (saveLock.current || loading) return;
    const amountCents = parseAmountCents(amount);
    if (amountCents === null) {
      setError('Enter a valid positive amount with up to 2 decimal places.');
      return;
    }
    if (!isValidDate(date.trim())) {
      setError('Enter a valid date in YYYY-MM-DD format.');
      return;
    }

    saveLock.current = true;
    setSaving(true);
    setError('');
    try {
      // Read existing records first so a failed initial load cannot hide older expenses.
      const existing = await expenseRepository.getAll();
      const saved = await expenseRepository.add({ amountCents, currency: 'AED', category, date: date.trim(), note: note.trim() });
      setExpenses([saved, ...existing]);
      setAmount('');
      setNote('');
      Alert.alert('Expense saved', 'Your expense is saved on this device.');
    } catch {
      setError('Unable to save expense. Please try again.');
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  }

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border, color: colors.text },
  ];
  const labelStyle = [styles.label, { color: colors.text }];

  return (
    <ScreenShell title="Add">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[styles.heading, { color: colors.text }]} accessibilityRole="header">
            New expense
          </Text>
          <Text style={[styles.caption, { color: colors.mutedText }]}>
            Expenses are saved on this device.
          </Text>

          <Text style={labelStyle}>Amount (AED)</Text>
          <TextInput
            accessibilityLabel="Expense amount in AED"
            editable={!saving}
            value={amount}
            onChangeText={(value) => {
              setAmount(value);
              setError('');
            }}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.mutedText}
            style={inputStyle}
            maxLength={12}
          />

          <Text style={labelStyle}>Category</Text>
          <View style={styles.categoryGrid} accessibilityRole="radiogroup">
            {CATEGORIES.map((item) => {
              const selected = item === category;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  disabled={saving}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selected ? colors.primarySoft : colors.surfaceGlassStrong,
                      borderColor: selected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: colors.text }]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={labelStyle}>Date</Text>
          <TextInput
            accessibilityLabel="Expense date in year month day format"
            editable={!saving}
            value={date}
            onChangeText={(value) => {
              setDate(value);
              setError('');
            }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.mutedText}
            keyboardType="numbers-and-punctuation"
            style={inputStyle}
            maxLength={10}
          />

          <Text style={labelStyle}>Note (optional)</Text>
          <TextInput
            accessibilityLabel="Expense note"
            editable={!saving}
            value={note}
            onChangeText={setNote}
            placeholder="What was this for?"
            placeholderTextColor={colors.mutedText}
            style={[inputStyle, styles.noteInput]}
            maxLength={160}
            multiline
            textAlignVertical="top"
          />

          {error ? (
            <Text accessibilityRole="alert" style={[styles.error, { color: colors.secondary }]}>
              {error}
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add expense"
            accessibilityState={{ disabled: loading || saving, busy: saving }}
            disabled={loading || saving}
            onPress={addExpense}
            style={[styles.saveButton, { opacity: loading || saving ? 0.5 : 1 }]}
          >
            <LinearGradient colors={colors.bubbleGradient} style={styles.saveGradient}>
              <Text style={[styles.saveText, { color: colors.activeText }]}>{saving ? 'Saving…' : 'Add expense'}</Text>
            </LinearGradient>
          </Pressable>

          <View style={[styles.summary, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
            <Text style={[styles.summaryHeading, { color: colors.text }]}>
              Saved · {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
            </Text>
            <Text style={[styles.total, { color: colors.primary }]}>{loading ? '…' : (total / 100).toFixed(2)}</Text>
            {expenses.slice(0, 5).map((expense) => (
              <View key={expense.id} style={[styles.expenseRow, { borderTopColor: colors.border }]}>
                <View style={styles.flex}>
                  <Text style={[styles.expenseCategory, { color: colors.text }]}>
                    {expense.category}
                  </Text>
                  <Text style={[styles.expenseMeta, { color: colors.mutedText }]} numberOfLines={2}>
                    {expense.date}{expense.note ? ` · ${expense.note}` : ''}
                  </Text>
                </View>
                <Text style={[styles.expenseAmount, { color: colors.text }]}>
                  {(expense.amountCents / 100).toFixed(2)}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scrollContent: { paddingBottom: 140 },
  heading: { fontSize: 25, fontWeight: '800', marginBottom: spacing.sm },
  caption: { fontSize: 14, lineHeight: 21, marginBottom: spacing.lg },
  label: { fontSize: 16, fontWeight: '700', marginBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderRadius: radii.md,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 18,
    marginBottom: spacing.lg,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    borderWidth: 1.5,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipText: { fontSize: 15, fontWeight: '600' },
  noteInput: { minHeight: 88, paddingTop: spacing.md },
  error: { fontSize: 14, lineHeight: 20, marginBottom: spacing.md, fontWeight: '600' },
  saveButton: { borderRadius: radii.md, overflow: 'hidden', minHeight: 56 },
  saveGradient: { minHeight: 56, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 18, fontWeight: '800' },
  summary: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.xl,
  },
  summaryHeading: { fontSize: 15, fontWeight: '700' },
  total: { fontSize: 28, fontWeight: '800', marginTop: spacing.sm, marginBottom: spacing.sm },
  expenseRow: {
    borderTopWidth: 1,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  expenseCategory: { fontSize: 16, fontWeight: '700' },
  expenseMeta: { fontSize: 13, lineHeight: 18, marginTop: 3 },
  expenseAmount: { fontSize: 16, fontWeight: '800' },
});
