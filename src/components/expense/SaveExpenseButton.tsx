import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { components,radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';
export function SaveExpenseButton({ saving, saved, disabled, onPress, editing=false, next=false }: { saving:boolean; saved:boolean; disabled:boolean; onPress:()=>void; editing?:boolean; next?:boolean }) {
  const {colors}=useDesignSystem();
  const label=next?'Continue':saved?'Expense saved':editing?'Save changes':'Save expense';
  return <LiquidPressable profile="capsule" haptic="light" highlightRadius={radii.lg} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled,busy:saving}} disabled={disabled} onPress={onPress} style={{opacity:disabled&&!saved&&!saving?components.entry.action.disabledOpacity:1,borderRadius:radii.lg,overflow:'hidden'}}>
    <LinearGradient colors={colors.bubbleGradient} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}>
      {saving?<ActivityIndicator color={colors.activeText}/>:<View style={styles.row}>
        <Ionicons name={next?'arrow-forward':saved||editing?'checkmark-circle':'add-circle-outline'} size={components.entry.field.iconSize} color={colors.activeText}/>
        <Text accessibilityLiveRegion="polite" style={{color:colors.activeText,fontSize:components.entry.action.labelSize,fontWeight:'800'}}>{label}</Text>
      </View>}
    </LinearGradient>
  </LiquidPressable>;
}
const styles=StyleSheet.create({gradient:{minHeight:components.entry.field.minHeight,alignItems:'center',justifyContent:'center',padding:spacing.sm},row:{flexDirection:'row',alignItems:'center',gap:spacing.sm}});
