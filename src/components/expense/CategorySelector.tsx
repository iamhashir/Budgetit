import { useState } from 'react';
import { Keyboard,StyleSheet,Text,TextInput,View,useWindowDimensions } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { categoryOptions,normalizeCategory,type Category } from '../../database/schema';
import { radii,spacing,useDesignSystem } from '../../theme';
import { categoryColor } from '../../theme/tokens/expense';
import { LiquidPressable } from '../../ui/motion';
import { categoryIcon } from './categoryIcons';

type Props={value:Category;savedCategories:readonly Category[];onChange:(value:Category)=>void;disabled:boolean;onEditingChange:(editing:boolean)=>void};
export function CategorySelector({value,savedCategories,onChange,disabled,onEditingChange}:Props){
  const {colors,mode}=useDesignSystem();
  const {width,fontScale}=useWindowDimensions();
  const [editing,setEditing]=useState(false);
  const [name,setName]=useState('');
  const category=normalizeCategory(name);
  const valid=category!==null&&category!=='Other';
  const count=width<350||fontScale>1.3?2:3;
  const options=[...categoryOptions(savedCategories,value),null];
  const rows=Array.from({length:Math.ceil(options.length/count)},(_,i)=>options.slice(i*count,(i+1)*count));
  function toggle(next:boolean){
    setEditing(next);onEditingChange(next);setName('');
    if(!next)Keyboard.dismiss();
  }
  function select(next:Category){
    if(disabled)return;
    onChange(next);
    if(editing)toggle(false);
  }
  return <View style={{gap:spacing.sm}}>
    <View style={{gap:spacing.sm}} accessibilityRole="radiogroup">
      {rows.map((row,index)=><View key={index} style={styles.row}>
        {row.map(item=>{
          const active=item===value;
          const tint=item?categoryColor(mode,item):colors.primary;
          return <View key={item??'add-category'} style={{flex:1,minWidth:0}}>
            <LiquidPressable profile="capsule" highlightRadius={radii.lg}
              accessibilityRole={item?'radio':'button'} accessibilityLabel={item??'Add category'}
              accessibilityState={item?{checked:active,disabled}:{expanded:editing,disabled}} disabled={disabled}
              onPress={()=>item?select(item):toggle(!editing)}
              style={[styles.card,{borderColor:active||(!item&&editing)?tint:colors.border,backgroundColor:active?colors.primarySoft:colors.surfaceGlassStrong}]}>
              <View style={[styles.icon,{backgroundColor:tint+'20'}]}><Ionicons name={item?categoryIcon(item):'add'} size={24} color={tint}/></View>
              {active&&<View pointerEvents="none" style={styles.check}><Ionicons name="checkmark-circle" size={16} color={tint}/></View>}
              <Text style={{color:colors.text,fontSize:13,fontWeight:active?'800':'600',textAlign:'center'}}>{item??'Add category'}</Text>
            </LiquidPressable>
          </View>;
        })}
        {Array.from({length:count-row.length},(_,i)=><View key={'spacer-'+i} style={{flex:1}}/>)}
      </View>)}
    </View>
    {editing&&<View style={[styles.editor,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
      <Text style={{color:colors.text,fontWeight:'700'}}>New category</Text>
      <TextInput autoFocus value={name} onChangeText={setName} editable={!disabled} maxLength={32}
        accessibilityLabel="Category name" placeholder="e.g. Travel" placeholderTextColor={colors.mutedText}
        returnKeyType="done" onSubmitEditing={()=>{if(valid&&category)select(category);}}
        style={[styles.input,{color:colors.text,borderColor:colors.border}]}/>
      <View style={styles.row}>
        <LiquidPressable containerStyle={{flex:1}} profile="subtle" accessibilityRole="button" disabled={disabled} onPress={()=>toggle(false)} style={styles.action}><Text style={{color:colors.mutedText,fontWeight:'700'}}>Cancel</Text></LiquidPressable>
        <LiquidPressable containerStyle={{flex:1}} profile="capsule" accessibilityRole="button" disabled={disabled||!valid} onPress={()=>{if(valid&&category)select(category);}} style={[styles.action,{backgroundColor:colors.primarySoft,opacity:valid?1:0.5}]}><Text style={{color:colors.text,fontWeight:'800'}}>Add category</Text></LiquidPressable>
      </View>
    </View>}
  </View>;
}
const styles=StyleSheet.create({
  row:{flexDirection:'row',gap:spacing.sm},
  card:{minHeight:86,borderWidth:1.5,borderRadius:radii.lg,alignItems:'center',justifyContent:'center',gap:5,paddingVertical:8,paddingHorizontal:2},
  icon:{width:36,height:36,borderRadius:13,alignItems:'center',justifyContent:'center'},
  check:{position:'absolute',top:6,right:6},
  editor:{borderWidth:1,borderRadius:radii.md,padding:spacing.md,gap:spacing.sm},
  input:{minHeight:48,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,fontSize:16},
  action:{minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:radii.md},
});
