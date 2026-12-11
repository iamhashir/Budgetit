import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { radii, spacing, useDesignSystem } from '../../theme';
import { Icon, MotionPress } from './ExpenseUI';
export function ExpenseNote({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled: boolean }) {
  const { colors } = useDesignSystem();
  const [open, setOpen] = useState(false);
  return <View style={[styles.card, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
    <MotionPress label="Add a note (optional)" expanded={open} onPress={() => setOpen(v => !v)} disabled={disabled}>
      <View style={styles.row}><Icon name="note" color={colors.primary} /><Text numberOfLines={1} style={[styles.label, { color: value ? colors.text : colors.mutedText }]}>{!open && value ? value : 'Add a note (optional)'}</Text><Icon name={open ? 'up' : 'down'} color={colors.mutedText} size={18} /></View>
    </MotionPress>
    {open && <TextInput accessibilityLabel="Expense note" value={value} onChangeText={onChange} editable={!disabled} placeholder="What was this for?" placeholderTextColor={colors.mutedText} maxLength={160} multiline textAlignVertical="top" style={[styles.input, { color: colors.text, borderTopColor: colors.border }]} />}
  </View>;
}
const styles = StyleSheet.create({
  card: { borderRadius: radii.md, borderWidth: 1, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, minHeight: 54 },
  label: { flex: 1, fontSize: 15 },
  input: { minHeight: 84, padding: spacing.md, borderTopWidth: 1, fontSize: 16 },
});
