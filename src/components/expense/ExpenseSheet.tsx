import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable, MotionOverlay, SheetDragHandle } from '../../ui/motion';

export function ExpenseSheet({ visible, title, close, onClosed, dismissEnabled = true, children }: PropsWithChildren<{ visible: boolean; title: string; close: () => void; onClosed?: () => void; dismissEnabled?: boolean }>) {
  const { colors } = useDesignSystem();
  return <MotionOverlay visible={visible} onDismiss={close} onClosed={onClosed} dismissEnabled={dismissEnabled} profile="sheet">
      <SafeAreaView edges={['bottom','left','right']} accessibilityViewIsModal style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <SheetDragHandle><View style={styles.grabArea}><View style={[styles.handle, { backgroundColor: colors.mutedText }]}/></View></SheetDragHandle>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{title}</Text>
          <LiquidPressable profile="subtle" highlightRadius={radii.md} accessibilityRole="button" disabled={!dismissEnabled} onPress={close} style={styles.done}><Text style={{ color: colors.primary, fontWeight: '800', fontSize: 16 }}>Done</Text></LiquidPressable>
        </View>
        <ScrollView style={{flexShrink:1}} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: spacing.md }}>{children}</ScrollView>
      </SafeAreaView>
  </MotionOverlay>;
}
const styles = StyleSheet.create({
  sheet: { flexShrink: 1, borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, borderWidth: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  grabArea:{minHeight:24,justifyContent:'center'},
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: 4 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  title: { fontSize: 21, fontWeight: '800', flex: 1 },
  done: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 8 },
});
