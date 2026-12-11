import type { PropsWithChildren } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../../theme';
import { useReducedMotion } from './feedback';

export function ExpenseSheet({ visible, title, close, children }: PropsWithChildren<{ visible: boolean; title: string; close: () => void }>) {
  const { colors } = useDesignSystem();
  const reduced = useReducedMotion();
  return <Modal visible={visible} transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={close}>
    <View style={styles.overlay}>
      <Pressable accessibilityLabel="Close" onPress={close} style={StyleSheet.absoluteFill}/>
      <SafeAreaView edges={['bottom','left','right']} accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]}/>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Pressable accessibilityRole="button" onPress={close} style={styles.done}><Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>Done</Text></Pressable>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: spacing.md }}>{children}</ScrollView>
      </SafeAreaView>
    </View>
  </Modal>;
}
const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: '#00000066' },
  sheet: { maxHeight: '90%', borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, borderWidth: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  title: { fontSize: 21, fontWeight: '800', flex: 1 },
  done: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
});
