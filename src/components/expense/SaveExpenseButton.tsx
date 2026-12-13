import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { components,radii,spacing,useDesignSystem } from '../../theme';
import { GlassFinish,glassSurface } from '../../ui/surfaces/GlassFinish';
import { LiquidPressable } from '../../ui/motion';
export function SaveExpenseButton({ saving, saved, disabled, onPress, editing=false, next=false }: { saving:boolean; saved:boolean; disabled:boolean; onPress:()=>void; editing?:boolean; next?:boolean }) {
  const {colors}=useDesignSystem();
  const label=next?'Continue':saved?'Expense saved':editing?'Save changes':'Save expense';
  return <LiquidPressable profile="capsule" haptic="light" highlightRadius={radii.lg} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled,busy:saving}} disabled={disabled} onPress={onPress} style={[glassSurface(colors.material,radii.lg,colors.material.edge,'action'),{opacity:disabled&&!saved&&!saving?components.entry.action.disabledOpacity:1,borderWidth:0,elevation:disabled?0:components.material.depth.action.elevation,shadowOpacity:disabled?0:colors.material.shadowOpacity}]}>
    <LinearGradient colors={colors.bubbleGradient} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}>
      <GlassFinish radius={radii.lg} accent/>
      {saving?<ActivityIndicator color={colors.activeText}/>:<View style={styles.row}>
        <Ionicons name={next?'arrow-forward':saved||editing?'checkmark-circle':'add-circle-outline'} size={components.entry.field.iconSize} color={colors.activeText}/>
        <Text accessibilityLiveRegion="polite" style={{color:colors.activeText,fontSize:components.entry.action.labelSize,fontWeight:'800'}}>{label}</Text>
      </View>}
    </LinearGradient>
  </LiquidPressable>;
}
const styles=StyleSheet.create({gradient:{borderRadius:radii.lg,overflow:'hidden',minHeight:components.entry.field.minHeight,alignItems:'center',justifyContent:'center',padding:spacing.sm},row:{flexDirection:'row',alignItems:'center',gap:spacing.sm}});
