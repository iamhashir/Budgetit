import { Image, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radii, spacing, useDesignSystem } from '../theme';
import { LiquidPressable } from '../ui/motion';

export function AppHeader({ onSettings }: { onSettings: () => void }) {
  const { colors } = useDesignSystem();
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
      <View style={styles.row}>
        <View style={styles.brand}>
          <Image source={require('../../assets/icon.png')} style={styles.logo} accessible={false} />
          <Text accessibilityRole="header" numberOfLines={1} style={[styles.name, { color: colors.text }]}>BudgetIt</Text>
        </View>
        <LiquidPressable profile="subtle" highlightRadius={radii.pill} accessibilityRole="button" accessibilityLabel="Open settings" onPress={onSettings}
          style={[styles.gear, { backgroundColor: colors.surfaceGlassStrong, borderColor: colors.border }]}>
          <Ionicons name="settings-outline" size={23} color={colors.text} />
        </LiquidPressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { borderBottomWidth: StyleSheet.hairlineWidth, zIndex: 1 },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, gap: spacing.md },
  brand: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  logo: { width: 34, height: 34, borderRadius: radii.sm },
  name: { flexShrink: 1, fontSize: 22, fontWeight: '800' },
  gear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radii.pill, borderWidth: 1 },
});
