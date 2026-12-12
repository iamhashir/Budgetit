import { useEffect,useRef,useState,useSyncExternalStore } from 'react';
import { Keyboard,StyleSheet,Text,View } from 'react-native';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import Ionicons from '@expo/vector-icons/Ionicons';
import { expenseName,type ExpenseName } from '../../../shared/expenseName';
import { getExpenseNames,addExpenseName } from '../../repositories/expenseNameRepository';
import { expenseRepository } from '../../repositories/expenseRepository';
import { radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable,successFeedback } from '../../ui/motion';
import { ExpenseSheet } from './ExpenseSheet';

type Props={category:string;value:string;visible:boolean;close:()=>void;onClosed:()=>void;select:(name:string)=>void};
export function ExpenseNamePicker({category,value,visible,close,onClosed,select}:Props){
  const {colors}=useDesignSystem();
  const [query,setQuery]=useState('');
  const [list,setList]=useState<{category:string;entries:ExpenseName[]}>({category:'',entries:[]});
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const lock=useRef(false);
  const revision=useSyncExternalStore(expenseRepository.subscribe,expenseRepository.getRevision,expenseRepository.getRevision);
  useEffect(()=>{
    if(!visible)return;
    let alive=true;
    setLoading(true);setError('');
    void getExpenseNames(category).then(entries=>{if(alive){setList({category,entries});setLoading(false);}}).catch(()=>{if(alive){setError('Unable to load saved names.');setLoading(false);}});
    return()=>{alive=false;};
  },[category,visible,revision]);
  const entries=list.category===category?list.entries:[];
  const candidate=expenseName(category,query);
  const match=candidate?entries.find(entry=>entry.key===candidate.key):undefined;
  const filtered=entries.filter(entry=>entry.key.includes(query.trim().normalize('NFC').toLowerCase()));
  function choose(name:string){
    if(lock.current)return;
    Keyboard.dismiss();select(name);close();
  }
  async function add(){
    if(!candidate||lock.current)return;
    if(match){choose(match.name);return;}
    lock.current=true;setBusy(true);setError('');
    try{
      const saved=await addExpenseName(category,candidate.name);
      successFeedback();Keyboard.dismiss();select(saved.name);close();
    }catch{setError('Unable to save expense name. Try again.');}
    finally{lock.current=false;setBusy(false);}
  }
  return <ExpenseSheet visible={visible} title="Expense name" close={()=>{if(!lock.current){Keyboard.dismiss();close();}}} onClosed={()=>{setQuery('');setError('');onClosed();}} dismissEnabled={!busy}>
    <View style={styles.content}>
      <Text style={{color:colors.mutedText,fontWeight:'700'}}>{category}</Text>
      <BottomSheetTextInput value={query} onChangeText={setQuery} editable={!busy} maxLength={80}
        accessibilityLabel="Find or add expense name" placeholder="Search or enter a new name" placeholderTextColor={colors.mutedText}
        underlineColorAndroid="transparent" returnKeyType="done" onSubmitEditing={()=>void add()}
        style={[styles.input,{color:colors.text,backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}/>
      {candidate&&!match&&<LiquidPressable profile="capsule" accessibilityRole="button" disabled={busy} onPress={()=>void add()} style={[styles.row,{backgroundColor:colors.primarySoft}]}>
        <Ionicons name="add-circle-outline" size={22} color={colors.primary}/><Text style={{flex:1,color:colors.text,fontWeight:'800'}}>Add {candidate.name}</Text>
      </LiquidPressable>}
      {loading&&entries.length===0?<Text style={{color:colors.mutedText}}>Loading saved names…</Text>:null}
      {!loading&&filtered.length===0&&!candidate?<Text style={{color:colors.mutedText}}>No saved names for this category yet.</Text>:null}
      {filtered.map(entry=><LiquidPressable key={entry.key} profile="subtle" accessibilityRole="button" accessibilityState={{selected:entry.name===value}} disabled={busy} onPress={()=>choose(entry.name)}
        style={[styles.row,{borderWidth:1,borderColor:colors.border,backgroundColor:colors.surfaceGlassStrong}]}>
        <Ionicons name="pricetag-outline" size={20} color={colors.primary}/><Text style={{flex:1,color:colors.text,fontWeight:'700'}}>{entry.name}</Text>
        {entry.name===value&&<Ionicons name="checkmark-circle" size={21} color={colors.primary}/>}
      </LiquidPressable>)}
      {value!==''&&<LiquidPressable profile="subtle" accessibilityRole="button" disabled={busy} onPress={()=>choose('')} style={styles.row}><Text style={{color:colors.mutedText}}>Clear expense name</Text></LiquidPressable>}
      {error!==''&&<Text accessibilityRole="alert" style={{color:colors.danger}}>{error}</Text>}
    </View>
  </ExpenseSheet>;
}
const styles=StyleSheet.create({
 content:{gap:spacing.sm,paddingTop:spacing.sm},
 input:{minHeight:48,borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md,fontSize:16},
 row:{minHeight:48,borderRadius:radii.md,padding:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.sm},
});
