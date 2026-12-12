import { useRef,useState } from 'react';
import { Keyboard,StyleSheet,Text,View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { normalizeCategory } from '../../database/schema';
import { setCategoryEnabled } from '../../repositories/categoryRepository';
import { radii,spacing,useDesignSystem } from '../../theme';
import { categoryColor } from '../../theme/tokens/expense';
import { LiquidPressable,successFeedback } from '../../ui/motion';
import { ExpenseSheet } from './ExpenseSheet';
import { categoryIcon } from './categoryIcons';

type Props={visible:boolean;categories:readonly string[];close:()=>void;onClosed?:()=>void;onAdded?:(name:string)=>void;onRemoved?:(name:string)=>void};
export function CategoryManager({visible,categories,close,onClosed,onAdded,onRemoved}:Props){
  const {colors,mode}=useDesignSystem();
  const [name,setName]=useState('');
  const [confirm,setConfirm]=useState<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const lock=useRef(false);
  const normalized=normalizeCategory(name);
  const duplicate=normalized!==null&&categories.includes(normalized);
  async function save(label:string,enabled:boolean){
    if(lock.current)return;
    lock.current=true;setBusy(true);setError('');
    try{
      await setCategoryEnabled(label,enabled);
      successFeedback();Keyboard.dismiss();setName('');setConfirm(null);
      if(enabled)onAdded?.(label);else onRemoved?.(label);
    }catch{setError('Unable to update category. Try again.');}
    finally{lock.current=false;setBusy(false);}
  }
  return <ExpenseSheet visible={visible} title="Manage categories" profile="calendar" dismissEnabled={!busy} close={()=>{if(!lock.current){Keyboard.dismiss();close();}}} onClosed={()=>{setName('');setConfirm(null);setError('');onClosed?.();}}>
    <View style={styles.content}>
      <View style={[styles.editor,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
        <Text style={{color:colors.text,fontWeight:'800'}}>Add a category</Text>
        <View style={styles.inputRow}>
          <BottomSheetTextInput value={name} onChangeText={setName} maxLength={32} editable={!busy} autoCorrect={false}
            accessibilityLabel="Category name" placeholder="e.g. Groceries" placeholderTextColor={colors.mutedText}
            returnKeyType="done" underlineColorAndroid="transparent"
            onSubmitEditing={()=>{if(normalized&&!duplicate)void save(normalized,true);}}
            style={[styles.input,{color:colors.text,borderColor:colors.border}]}/>
          <LiquidPressable profile="capsule" accessibilityRole="button" accessibilityLabel="Add category" disabled={busy||!normalized||duplicate}
            onPress={()=>{if(normalized&&!duplicate)void save(normalized,true);}} style={[styles.add,{backgroundColor:colors.primarySoft,opacity:normalized&&!duplicate?1:0.45}]}>
            <Ionicons name="add" size={24} color={colors.primary}/>
          </LiquidPressable>
        </View>
        {duplicate&&<Text style={{color:colors.mutedText}}>This category already exists.</Text>}
      </View>
      <Text accessibilityRole="header" style={{color:colors.mutedText,fontWeight:'700'}}>Your categories · {categories.length}</Text>
      {categories.map(category=>{
        const tint=categoryColor(mode,category);
        return <View key={category} style={[styles.editor,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
          <View style={styles.inputRow}>
            <View style={[styles.icon,{backgroundColor:tint+'20'}]}><Ionicons name={categoryIcon(category)} size={22} color={tint}/></View>
            <Text style={{flex:1,color:colors.text,fontWeight:'700'}}>{category}</Text>
            <LiquidPressable profile="subtle" disabled={busy} accessibilityRole="button" accessibilityLabel={'Remove '+category} onPress={()=>{Keyboard.dismiss();setConfirm(category);}} style={styles.add}><Ionicons name="remove-circle-outline" size={23} color={colors.danger}/></LiquidPressable>
          </View>
          {confirm===category&&<>
            <Text style={{color:colors.mutedText}}>Remove from your category list? Existing transactions stay unchanged.</Text>
            <View style={styles.inputRow}>
              <LiquidPressable containerStyle={{flex:1}} profile="subtle" disabled={busy} accessibilityRole="button" onPress={()=>setConfirm(null)} style={styles.add}><Text style={{color:colors.text,fontWeight:'700'}}>Cancel</Text></LiquidPressable>
              <LiquidPressable containerStyle={{flex:1}} profile="capsule" disabled={busy} accessibilityRole="button" onPress={()=>void save(category,false)} style={[styles.add,{backgroundColor:colors.dangerSoft}]}><Text style={{color:colors.danger,fontWeight:'800'}}>Remove</Text></LiquidPressable>
            </View>
          </>}
        </View>;
      })}
      {error!==''&&<Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>}
    </View>
  </ExpenseSheet>;
}
const styles=StyleSheet.create({
 content:{gap:spacing.sm,paddingTop:spacing.sm},editor:{padding:spacing.sm,borderWidth:1,borderRadius:radii.md,gap:spacing.sm},
 inputRow:{flexDirection:'row',alignItems:'center',gap:spacing.sm},input:{flex:1,minWidth:0,minHeight:48,borderRadius:radii.md,borderWidth:1,paddingHorizontal:spacing.md,fontSize:16},
 add:{minWidth:48,minHeight:48,alignItems:'center',justifyContent:'center',borderRadius:radii.md,paddingHorizontal:spacing.sm},
 icon:{width:36,height:36,alignItems:'center',justifyContent:'center',borderRadius:radii.sm},
});
