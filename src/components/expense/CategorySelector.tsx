import { StyleSheet,Text,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { components,borderWidths,radii,spacing,useDesignSystem } from '../../theme';
import type { EntryLayout } from '../../theme/entryLayout';
import { categoryColor } from '../../theme/tokens/expense';
import { GlassFinish,glassSurface } from '../../ui/surfaces/GlassFinish';
import { LiquidPressable } from '../../ui/motion';
import { categoryIcon } from './categoryIcons';

type Props={layout:EntryLayout;value:string;categories:readonly string[];onChange:(value:string)=>void;disabled:boolean;onManage:()=>void};
export function CategorySelector({layout,value,categories,onChange,disabled,onManage}:Props){
  const {colors,mode}=useDesignSystem();
  const count=layout.columns;
  const options=[...categories,...(value&&!categories.includes(value)?[value]:[])];
  const rows=Array.from({length:Math.ceil(options.length/count)},(_,i)=>options.slice(i*count,(i+1)*count));
  return <View style={{gap:layout.columnGap}}>
    <View style={styles.header}>
      <Text accessibilityRole="header" style={{color:colors.text,fontSize:components.entry.category.headingSize,fontWeight:'800'}}>Category</Text>
      <LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Manage categories" disabled={disabled} onPress={onManage} style={styles.manage}>
        <Ionicons name="options-outline" size={19} color={colors.primary}/><Text style={{color:colors.primary,fontWeight:'700'}}>Manage</Text>
      </LiquidPressable>
    </View>
    <View style={{gap:layout.columnGap}} accessibilityRole="radiogroup">
      {rows.map((row,index)=><View key={index} style={[styles.row,{gap:layout.columnGap}]}>
        {row.map(item=>{
          const active=item===value,tint=categoryColor(mode,item);
          return <View key={item} style={[styles.tile,{width:layout.categoryWidth}]}>
            <LiquidPressable profile="capsule" highlightRadius={radii.lg} accessibilityRole="radio" accessibilityLabel={item} accessibilityState={{checked:active,disabled}} disabled={disabled}
              containerStyle={styles.fill} onPress={()=>onChange(item)} style={[styles.card,glassSurface(colors.material,radii.lg,active?tint:colors.material.edge),{minHeight:layout.categoryHeight,borderWidth:active?borderWidths.strong:borderWidths.hairline}]}>
              <GlassFinish radius={radii.lg} selected={active}/>
              <View style={[styles.icon,{backgroundColor:tint+'20'}]}><Ionicons name={categoryIcon(item)} size={components.entry.category.iconSize} color={tint}/></View>
              {active&&<View pointerEvents="none" style={styles.check}><Ionicons name="checkmark-circle" size={components.entry.category.checkSize} color={tint}/></View>}
              <Text style={{color:colors.text,fontSize:components.entry.category.labelSize,fontWeight:active?'800':'600',textAlign:'center'}}>{item}</Text>
            </LiquidPressable>
          </View>;
        })}
      </View>)}
    </View>
    {categories.length===0&&<LiquidPressable profile="capsule" disabled={disabled} accessibilityRole="button" onPress={onManage} style={[styles.manage,{justifyContent:'center',backgroundColor:colors.primarySoft}]}><Text style={{color:colors.primary,fontWeight:'800'}}>Add category</Text></LiquidPressable>}
  </View>;
}
const styles=StyleSheet.create({
 header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:spacing.xs},
 manage:{minHeight:components.entry.key.minHeight,flexDirection:'row',alignItems:'center',gap:spacing.xs,paddingHorizontal:spacing.sm,borderRadius:radii.md},
 row:{flexDirection:'row',alignItems:'stretch',justifyContent:'center'},
 tile:{minWidth:0},
 fill:{flex:1},
 card:{flexGrow:1,borderWidth:borderWidths.medium,borderRadius:radii.lg,alignItems:'center',justifyContent:'center',gap:spacing.xs,padding:spacing.xs},
 icon:{width:components.entry.category.iconSurface,height:components.entry.category.iconSurface,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
 check:{position:'absolute',top:spacing.xs,right:spacing.xs},
});
