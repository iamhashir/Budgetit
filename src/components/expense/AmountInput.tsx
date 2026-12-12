import { StyleSheet,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';

// One visible amount; no second preview behind a keypad drawer.
export function AmountEntry({value,onKey,disabled}:{value:string;onKey:(key:string)=>void;disabled:boolean}){
  const {colors}=useDesignSystem();
  return <View style={styles.content}>
    <View style={styles.hero} accessible accessibilityLabel={'Expense amount, AED '+(value||'0.00')}>
      <Text style={{color:colors.mutedText,fontSize:14,fontWeight:'600'}}>Expense amount</Text>
      <View style={styles.amountRow}>
        <Text style={{color:colors.primary,fontSize:20,fontWeight:'800'}}>AED</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.4} style={[styles.amount,{color:value?colors.text:colors.mutedText}]}>{value||'0.00'}</Text>
      </View>
      <LinearGradient colors={colors.bubbleGradient} style={styles.accent}/>
    </View>
    {['123','456','789','.0⌫'].map(row=><View key={row} style={styles.row}>
      {Array.from(row).map(key=><LiquidPressable key={key} containerStyle={{flex:1,minWidth:0}} profile="key" highlightRadius={radii.lg} accessibilityRole="button" accessibilityLabel={key==='⌫'?'Backspace':key==='.'?'Decimal point':key} disabled={disabled}
        onPress={()=>onKey(key==='⌫'?'back':key)} style={[styles.key,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
        {key==='⌫'?<Ionicons name="backspace-outline" size={25} color={colors.primary}/>:<Text style={{color:colors.text,fontSize:26,fontWeight:'600',fontVariant:['tabular-nums']}}>{key}</Text>}
      </LiquidPressable>)}
    </View>)}
  </View>;
}
const styles=StyleSheet.create({
 content:{gap:spacing.sm},
 hero:{alignItems:'center',justifyContent:'center',gap:spacing.sm,paddingVertical:spacing.lg},
 amountRow:{flexDirection:'row',alignItems:'baseline',justifyContent:'center',gap:spacing.xs,maxWidth:'100%'},
 amount:{fontSize:58,fontWeight:'800',fontVariant:['tabular-nums'],flexShrink:1},
 accent:{width:64,height:3,borderRadius:radii.pill},
 row:{flexDirection:'row',gap:spacing.sm},
 key:{minHeight:54,borderRadius:radii.lg,borderWidth:1,alignItems:'center',justifyContent:'center'},
});
