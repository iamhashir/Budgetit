import { StyleSheet,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { components,borderWidths,radii,spacing,useDesignSystem } from '../../theme';
import type { EntryLayout } from '../../theme/entryLayout';
import { GlassFinish,glassSurface } from '../../ui/surfaces/GlassFinish';
import { LiquidPressable } from '../../ui/motion';

// One visible amount; no second preview behind a keypad drawer.
export function AmountEntry({value,onKey,disabled,layout}:{value:string;onKey:(key:string)=>void;disabled:boolean;layout:EntryLayout}){
  const {colors}=useDesignSystem();
  return <View style={[styles.content,{gap:layout.gap}]}>
    <View style={[styles.hero,glassSurface(colors.material,radii.xl),{paddingVertical:layout.gap,paddingHorizontal:spacing.md}]} accessible accessibilityLabel={'Expense amount, AED '+(value||'0.00')}>
      <GlassFinish radius={radii.xl}/>
      <Text style={{color:colors.mutedText,fontSize:components.entry.amount.labelSize,fontWeight:'600'}}>Expense amount</Text>
      <View style={styles.amountRow}>
        <Text style={{color:colors.primary,fontSize:components.entry.amount.currencySize,fontWeight:'800'}}>AED</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.4} style={[styles.amount,{fontSize:layout.amountSize,color:colors.text}]}>{value||'0.00'}</Text>
      </View>
      <LinearGradient colors={colors.bubbleGradient} style={styles.accent}/>
    </View>
    <View style={{gap:layout.columnGap}}>
    {['123','456','789','.0⌫'].map(row=><View key={row} style={[styles.row,{gap:layout.columnGap}]}>
      {Array.from(row).map(key=><LiquidPressable key={key} containerStyle={{flex:1,minWidth:0}} profile="key" highlightRadius={radii.lg} accessibilityRole="button" accessibilityLabel={key==='⌫'?'Backspace':key==='.'?'Decimal point':key} disabled={disabled}
        onPress={()=>onKey(key==='⌫'?'back':key)} style={[styles.key,glassSurface(colors.material,radii.lg),{minHeight:layout.keyHeight,paddingVertical:spacing.xs}]}>
        <GlassFinish radius={radii.lg}/>
        {key==='⌫'?<Ionicons name="backspace-outline" size={components.entry.key.iconSize} color={colors.primary}/>:<Text style={{color:colors.text,fontSize:components.entry.key.fontSize,fontWeight:'600',fontVariant:['tabular-nums']}}>{key}</Text>}
      </LiquidPressable>)}
    </View>)}
    </View>
  </View>;
}
const styles=StyleSheet.create({
 content:{flexGrow:1,justifyContent:'space-between'},
 hero:{flexGrow:1,minHeight:components.entry.amount.heroMinHeight,alignItems:'center',justifyContent:'center',gap:spacing.sm},
 amountRow:{flexDirection:'row',alignItems:'baseline',justifyContent:'center',gap:spacing.xs,maxWidth:'100%'},
 amount:{fontWeight:'800',fontVariant:['tabular-nums'],flexShrink:1},
 accent:{width:components.entry.amount.accentWidth,height:components.entry.progress.trackHeight,borderRadius:radii.pill},
 row:{flexDirection:'row'},
 key:{borderRadius:radii.lg,borderWidth:borderWidths.hairline,alignItems:'center',justifyContent:'center'},
});
