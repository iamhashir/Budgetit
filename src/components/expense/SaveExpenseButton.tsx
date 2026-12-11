import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SymbolView } from 'expo-symbols';
import { useDesignSystem } from '../../theme';
import { MotionPressable } from './MotionPressable';
export function SaveExpenseButton({ saving, saved, disabled, onPress }: { saving:boolean; saved:boolean; disabled:boolean; onPress:()=>void }) {
  const {colors,mode}=useDesignSystem();
  return <MotionPressable accessibilityRole="button" accessibilityLabel={saved?'Expense saved':'Save expense'} accessibilityState={{disabled,busy:saving}} disabled={disabled} onPress={onPress} style={{opacity:disabled&&!saved&&!saving?0.5:1,borderRadius:22,overflow:'hidden'}}>
    <LinearGradient colors={saved ? (mode==='dark'?['#B7E9D1','#8FD7B6']:['#237652','#165E42']) : colors.bubbleGradient} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.gradient}>
      <View pointerEvents="none" style={styles.reflection}/>
      {saving?<ActivityIndicator color={colors.activeText}/>:<View style={styles.row}>
        <SymbolView name={saved?{ios:'checkmark.circle.fill',android:'check_circle',web:'check_circle'}:{ios:'plus.circle',android:'add_circle',web:'add_circle'}} size={22} tintColor={colors.activeText}/>
        <Text accessibilityLiveRegion="polite" style={{color:colors.activeText,fontSize:17,fontWeight:'700'}}>{saved?'Expense saved':'Save expense'}</Text>
      </View>}
    </LinearGradient>
  </MotionPressable>;
}
const styles=StyleSheet.create({gradient:{minHeight:56,alignItems:'center',justifyContent:'center',padding:8},row:{flexDirection:'row',alignItems:'center',gap:8},reflection:{position:'absolute',top:1,left:22,right:22,height:1,backgroundColor:'#FFFFFF72'}});
