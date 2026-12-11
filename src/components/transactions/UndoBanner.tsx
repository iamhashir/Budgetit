import { StyleSheet, Text, View } from 'react-native';
import { LiquidPressable } from '../../ui/motion';
import { radii, spacing, useDesignSystem } from '../../theme';
export function UndoBanner({busy,error,restore}:{busy:boolean;error:string;restore:()=>void}){
  const {colors}=useDesignSystem();
  return <View accessibilityLiveRegion="polite" style={[styles.banner,{backgroundColor:colors.surface,borderColor:colors.glassBorder}]}>
    <View style={{flex:1,gap:spacing.xs}}><Text style={{color:colors.text,fontWeight:'700'}}>Expense deleted</Text>{error?<Text style={{color:colors.danger}}>{error}</Text>:null}</View>
    <LiquidPressable profile="capsule" disabled={busy} highlightRadius={radii.pill} accessibilityRole="button" onPress={restore} style={[styles.button,{backgroundColor:colors.primarySoft}]}><Text style={{color:colors.text,fontWeight:'800'}}>Undo</Text></LiquidPressable>
  </View>;
}
const styles=StyleSheet.create({banner:{borderRadius:radii.lg,borderWidth:1,padding:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.sm},button:{minHeight:44,borderRadius:radii.pill,paddingHorizontal:spacing.md,alignItems:'center',justifyContent:'center'}});
