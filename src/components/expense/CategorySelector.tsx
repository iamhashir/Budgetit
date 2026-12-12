import { StyleSheet,Text,View,useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { radii,spacing,useDesignSystem } from '../../theme';
import { categoryColor } from '../../theme/tokens/expense';
import { LiquidPressable } from '../../ui/motion';
import { categoryIcon } from './categoryIcons';

type Props={value:string;categories:readonly string[];onChange:(value:string)=>void;disabled:boolean;onManage:()=>void};
export function CategorySelector({value,categories,onChange,disabled,onManage}:Props){
  const {colors,mode}=useDesignSystem();
  const {width,fontScale}=useWindowDimensions();
  const count=width<350||fontScale>1.3?2:3;
  const options=[...categories,...(value&&!categories.includes(value)?[value]:[])];
  const rows=Array.from({length:Math.ceil(options.length/count)},(_,i)=>options.slice(i*count,(i+1)*count));
  return <View style={{gap:spacing.sm}}>
    <View style={styles.header}>
      <Text accessibilityRole="header" style={{color:colors.text,fontSize:16,fontWeight:'800'}}>Category</Text>
      <LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Manage categories" disabled={disabled} onPress={onManage} style={styles.manage}>
        <Ionicons name="options-outline" size={19} color={colors.primary}/><Text style={{color:colors.primary,fontWeight:'700'}}>Manage</Text>
      </LiquidPressable>
    </View>
    <View style={{gap:spacing.sm}} accessibilityRole="radiogroup">
      {rows.map((row,index)=><View key={index} style={styles.row}>
        {row.map(item=>{
          const active=item===value,tint=categoryColor(mode,item);
          return <View key={item} style={{flex:1,minWidth:0}}>
            <LiquidPressable profile="capsule" highlightRadius={radii.lg} accessibilityRole="radio" accessibilityLabel={item} accessibilityState={{checked:active,disabled}} disabled={disabled}
              onPress={()=>onChange(item)} style={[styles.card,{borderColor:active?tint:colors.border,backgroundColor:active?colors.primarySoft:colors.surfaceGlassStrong}]}>
              <View style={[styles.icon,{backgroundColor:tint+'20'}]}><Ionicons name={categoryIcon(item)} size={22} color={tint}/></View>
              {active&&<View pointerEvents="none" style={styles.check}><Ionicons name="checkmark-circle" size={16} color={tint}/></View>}
              <Text numberOfLines={2} style={{color:colors.text,fontSize:13,fontWeight:active?'800':'600',textAlign:'center'}}>{item}</Text>
            </LiquidPressable>
          </View>;
        })}
        {Array.from({length:count-row.length},(_,i)=><View key={'spacer-'+i} style={{flex:1}}/>)}
      </View>)}
    </View>
    {categories.length===0&&<LiquidPressable profile="capsule" disabled={disabled} accessibilityRole="button" onPress={onManage} style={[styles.manage,{justifyContent:'center',backgroundColor:colors.primarySoft}]}><Text style={{color:colors.primary,fontWeight:'800'}}>Add category</Text></LiquidPressable>}
  </View>;
}
const styles=StyleSheet.create({
 header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:spacing.xs},
 manage:{minHeight:44,flexDirection:'row',alignItems:'center',gap:spacing.xs,paddingHorizontal:spacing.sm,borderRadius:radii.md},
 row:{flexDirection:'row',gap:spacing.sm},
 card:{minHeight:76,borderWidth:1.5,borderRadius:radii.lg,alignItems:'center',justifyContent:'center',gap:spacing.xs,padding:spacing.xs},
 icon:{width:32,height:32,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
 check:{position:'absolute',top:6,right:6},
});
