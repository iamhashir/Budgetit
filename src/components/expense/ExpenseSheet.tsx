import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable, MotionSheet, type SheetProfile } from '../../ui/motion';

export function ExpenseSheet({visible,title,close,onClosed,dismissEnabled=true,profile='standard',overlay,children}:PropsWithChildren<{
  visible:boolean;title:string;close:()=>void;onClosed?:()=>void;dismissEnabled?:boolean;profile?:SheetProfile;overlay?:{content:React.ReactNode;onBack:()=>void};
}>) {
  const {colors}=useDesignSystem();
  const header=<View style={styles.header}>
    <Text accessibilityRole="header" style={[styles.title,{color:colors.text}]}>{title}</Text>
    <LiquidPressable profile="subtle" highlightRadius={radii.md} accessibilityRole="button" disabled={!dismissEnabled} onPress={close} style={styles.done}>
      <Text style={{color:colors.primary,fontWeight:'800',fontSize:16}}>Done</Text>
    </LiquidPressable>
  </View>;
  return <MotionSheet visible={visible} onDismiss={close} onClosed={onClosed} dismissEnabled={dismissEnabled} profile={profile} header={header} overlay={overlay}>{children}</MotionSheet>;
}
const styles=StyleSheet.create({
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:spacing.sm},
  title:{fontSize:21,fontWeight:'800',flex:1},
  done:{minHeight:48,justifyContent:'center',paddingHorizontal:spacing.sm},
});
