import { useEffect,useRef,useState,useSyncExternalStore } from 'react';
import { Keyboard,StyleSheet,Text,TextInput,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { merchant,type MerchantSuggestion } from '../../../shared/merchant';
import { addMerchant,getMerchants } from '../../repositories/merchantRepository';
import { expenseRepository } from '../../repositories/expenseRepository';
import { components,borderWidths,radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable,successFeedback } from '../../ui/motion';

export function MerchantSelector({sectionGap,value,disabled,onSelect,onBusy}:{sectionGap:number;value:string;disabled:boolean;onSelect:(entry:MerchantSuggestion|null)=>void;onBusy:(busy:boolean)=>void}){
  const {colors}=useDesignSystem();
  const [query,setQuery]=useState('');
  const [entries,setEntries]=useState<MerchantSuggestion[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [retry,setRetry]=useState(0);
  const lock=useRef(false);
  const alive=useRef(true);
  const revision=useSyncExternalStore(expenseRepository.subscribe,expenseRepository.getRevision,expenseRepository.getRevision);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
  useEffect(()=>{
    let active=true;
    setLoading(true);
    void getMerchants().then(list=>{if(active){setEntries(list);setLoading(false);setError('');}}).catch(()=>{if(active){setLoading(false);setError('Unable to load merchants.');}});
    return()=>{active=false;};
  },[revision,retry]);
  const candidate=merchant(query);
  const match=candidate?entries.find(entry=>entry.key===candidate.key):undefined;
  const search=query.trim().normalize('NFC').replace(/\s+/g,' ').toLowerCase();
  const filtered=entries.filter(entry=>entry.key.includes(search)).slice(0,search?40:6);
  async function choose(entry:MerchantSuggestion){
    if(lock.current||disabled)return;
    lock.current=true;setBusy(true);onBusy(true);setError('');
    try{
      const saved=await addMerchant(entry.name);
      if(!alive.current)return;
      if(!entries.some(item=>item.key===entry.key))successFeedback();
      Keyboard.dismiss();
      onSelect({...entry,...saved});
    }catch{if(alive.current)setError('Unable to save merchant. Try again.');}
    finally{lock.current=false;if(alive.current){setBusy(false);onBusy(false);}}
  }
  const blocked=disabled||busy;
  return <View style={[styles.content,{gap:sectionGap}]}>
    <Text accessibilityRole="header" style={{color:colors.text,fontSize:22,fontWeight:'800'}}>Where did you spend?</Text>
    <View style={[styles.search,{borderColor:colors.border,backgroundColor:colors.surfaceGlassStrong}]}>
      <Ionicons name="search-outline" size={22} color={colors.mutedText}/>
      <TextInput value={query} onChangeText={setQuery} maxLength={80} editable={!blocked} autoCorrect={false}
        accessibilityLabel="Search or add merchant" placeholder="Search or add merchant" placeholderTextColor={colors.mutedText}
        underlineColorAndroid="transparent" returnKeyType="done" onSubmitEditing={()=>{if(candidate)void choose(match??candidate);}}
        style={{flex:1,minWidth:0,minHeight:components.entry.field.minHeight,color:colors.text,fontSize:16,paddingVertical:spacing.xs}}/>
      {query!==''&&<LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Clear search" disabled={blocked} onPress={()=>setQuery('')} style={styles.clear}><Ionicons name="close-circle" size={20} color={colors.mutedText}/></LiquidPressable>}
    </View>
    {candidate&&!match&&<LiquidPressable profile="capsule" disabled={blocked} accessibilityRole="button" onPress={()=>void choose(candidate)} style={[styles.row,{backgroundColor:colors.primarySoft,borderColor:colors.primary}]}>
      <Ionicons name="add-circle-outline" size={24} color={colors.primary}/><Text style={{flex:1,color:colors.text,fontWeight:'800'}}>Add {candidate.name}</Text>
    </LiquidPressable>}
    {filtered.length>0&&<Text style={{color:colors.mutedText,fontSize:13,fontWeight:'700'}}>{search?'Matches':'Recently used'}</Text>}
    {filtered.map(entry=><LiquidPressable key={entry.key} profile="standard" highlightRadius={radii.md} disabled={blocked} accessibilityRole="button" accessibilityState={{selected:merchant(value)?.key===entry.key}} onPress={()=>void choose(entry)} style={[styles.row,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
      <View style={[styles.icon,{backgroundColor:colors.primarySoft}]}><Ionicons name="storefront-outline" size={21} color={colors.primary}/></View>
      <View style={{flex:1,minWidth:0,gap:spacing.xxs}}><Text style={{color:colors.text,fontSize:15,fontWeight:'800'}}>{entry.name}</Text>{entry.category&&<Text style={{color:colors.mutedText,fontSize:12}}>{entry.category}</Text>}</View>
      <Ionicons name={merchant(value)?.key===entry.key?'checkmark-circle':'chevron-forward'} color={colors.mutedText} size={20}/>
    </LiquidPressable>)}
    {loading&&entries.length===0?<Text style={{color:colors.mutedText}}>Loading merchants…</Text>:null}
    {!loading&&entries.length===0&&!candidate?<Text style={{color:colors.mutedText}}>Enter a merchant name to get started.</Text>:null}
    {error!==''&&<LiquidPressable profile="subtle" accessibilityRole="button" onPress={()=>setRetry(n=>n+1)} style={styles.skip}><Text style={{color:colors.danger}}>{error} Retry</Text></LiquidPressable>}
    <LiquidPressable profile="subtle" disabled={blocked} accessibilityRole="button" onPress={()=>{Keyboard.dismiss();onSelect(null);}} style={styles.skip}><Text style={{color:colors.mutedText,fontWeight:'700'}}>Skip merchant</Text><Ionicons name="arrow-forward" size={17} color={colors.mutedText}/></LiquidPressable>
  </View>;
}
const styles=StyleSheet.create({
 content:{flexGrow:1},
 search:{borderWidth:borderWidths.hairline,borderRadius:radii.md,paddingHorizontal:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.xs},
 clear:{minWidth:components.entry.progress.minHeight,minHeight:components.entry.progress.minHeight,alignItems:'center',justifyContent:'center'},
 row:{minHeight:components.entry.field.minHeight,borderWidth:1,borderRadius:radii.md,flexDirection:'row',alignItems:'center',gap:spacing.sm,padding:spacing.sm},
 icon:{width:38,height:38,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
 skip:{minHeight:components.entry.progress.minHeight,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xs},
});
