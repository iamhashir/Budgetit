import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { radii, useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
export function SaveExpenseButton({ saving, saved, disabled, onPress, editing=false }: { saving:boolean; saved:boolean; disabled:boolean; onPress:()=>void; editing?:boolean }) {
  const {colors}=useDesignSystem();
  const label=saved?'Expense saved':editing?'Save changes':'Save expense';
  return <LiquidPressable profile="capsule" haptic="light" highlightRadius={radii.lg} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled,busy:saving}} disabled={disabled} onPress={onPress} style={{opacity:disabled&&!saved&&!saving?0.5:1,borderRadius:radii.lg,overflow:'hidden'}}>
    <LinearGradient colors={colors.bubbleGradient} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}>
      {saving?<ActivityIndicator color={colors.activeText}/>:<View style={styles.row}>
        <SymbolView name={saved||editing?{ios:'checkmark.circle.fill',android:'check_circle',web:'check_circle'}:{ios:'plus.circle',android:'add_circle',web:'add_circle'}} size={22} tintColor={colors.activeText}/>
        <Text accessibilityLiveRegion="polite" style={{color:colors.activeText,fontSize:17,fontWeight:'800'}}>{label}</Text>
      </View>}
    </LinearGradient>
  </LiquidPressable>;
}
const styles=StyleSheet.create({gradient:{minHeight:56,alignItems:'center',justifyContent:'center',padding:8},row:{flexDirection:'row',alignItems:'center',gap:8}});
