import { useEffect,useRef,useState,useSyncExternalStore } from 'react';
import { Keyboard,StyleSheet,Text,TextInput,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { merchant,type MerchantSuggestion } from '../../../shared/merchant';
import { addMerchant,getMerchants } from '../../repositories/merchantRepository';
import { expenseRepository } from '../../repositories/expenseRepository';
import { components,borderWidths,radii,spacing,useDesignSystem } from '../../theme';
import { GlassFinish,glassSurface } from '../../ui/surfaces/GlassFinish';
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
  const filtered=entries.filter(entry=>entry.key.includes(search));
  const current=entries.find(entry=>entry.key===merchant(value)?.key);
  const pinned=search?match:current;
  const visibleEntries=(pinned?[pinned,...filtered.filter(entry=>entry.key!==pinned.key)]:filtered).slice(0,search?components.entry.merchant.searchLimit:components.entry.merchant.recentLimit);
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
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={{flex:1,color:colors.text,fontSize:components.entry.merchant.headingSize,fontWeight:'800'}}>Where did you spend?</Text>
      <LiquidPressable profile="subtle" disabled={blocked} accessibilityRole="button" accessibilityLabel="Skip merchant" onPress={()=>{if(lock.current||blocked)return;Keyboard.dismiss();onSelect(null);}} style={styles.skip}><Text style={{color:colors.mutedText,fontWeight:'700'}}>Skip</Text><Ionicons name="arrow-forward" size={components.entry.summary.editIconSize} color={colors.mutedText}/></LiquidPressable>
    </View>
    <View style={[styles.search,glassSurface(colors.material,radii.md)]}>
      <GlassFinish radius={radii.md}/>
      <Ionicons name="search-outline" size={components.entry.field.iconSize} color={colors.mutedText}/>
      <TextInput value={query} onChangeText={setQuery} maxLength={80} editable={!blocked} autoCorrect={false}
        accessibilityLabel="Search or add merchant" placeholder="Search or add merchant" placeholderTextColor={colors.mutedText}
        underlineColorAndroid="transparent" returnKeyType="done" onSubmitEditing={()=>{if(candidate)void choose(match??candidate);}}
        style={{flex:1,minWidth:0,minHeight:components.entry.field.minHeight,color:colors.text,fontSize:components.entry.merchant.inputSize,paddingVertical:spacing.xs}}/>
      {query!==''&&<LiquidPressable profile="subtle" accessibilityRole="button" accessibilityLabel="Clear search" disabled={blocked} onPress={()=>setQuery('')} style={styles.clear}><Ionicons name="close-circle" size={components.entry.field.iconSize} color={colors.mutedText}/></LiquidPressable>}
    </View>
    {candidate&&!match&&<LiquidPressable profile="capsule" disabled={blocked} accessibilityRole="button" onPress={()=>void choose(candidate)} style={[styles.row,glassSurface(colors.material,radii.md,colors.primary)]}>
      <GlassFinish radius={radii.md} selected/>
      <Ionicons name="add-circle-outline" size={components.entry.merchant.headingSize} color={colors.primary}/><Text style={{flex:1,color:colors.text,fontWeight:'800'}}>Add {candidate.name}</Text>
    </LiquidPressable>}
    {visibleEntries.length>0&&<Text style={{color:colors.mutedText,fontSize:components.entry.summary.labelSize,fontWeight:'700'}}>{search?'Matches':'Recently used'}</Text>}
    {visibleEntries.map(entry=><LiquidPressable key={entry.key} profile="standard" highlightRadius={radii.md} disabled={blocked} accessibilityRole="button" accessibilityState={{selected:merchant(value)?.key===entry.key}} onPress={()=>void choose(entry)} style={[styles.row,glassSurface(colors.material,radii.md)]}>
      <GlassFinish radius={radii.md} selected={merchant(value)?.key===entry.key}/>
      <View style={[styles.icon,{backgroundColor:colors.primarySoft}]}><Ionicons name="storefront-outline" size={components.entry.field.iconSize} color={colors.primary}/></View>
      <View style={{flex:1,minWidth:0,gap:spacing.xxs}}><Text style={{color:colors.text,fontSize:components.entry.field.fontSize,fontWeight:'800'}}>{entry.name}</Text>{entry.category&&<Text style={{color:colors.mutedText,fontSize:components.entry.summary.labelSize}}>{entry.category}</Text>}</View>
      <Ionicons name={merchant(value)?.key===entry.key?'checkmark-circle':'chevron-forward'} color={colors.mutedText} size={components.entry.field.iconSize}/>
    </LiquidPressable>)}
    {loading&&entries.length===0?<Text style={{color:colors.mutedText}}>Loading merchants…</Text>:null}
    {!loading&&entries.length===0&&!candidate?<Text style={{color:colors.mutedText}}>Enter a merchant name to get started.</Text>:null}
    {error!==''&&<LiquidPressable profile="subtle" accessibilityRole="button" onPress={()=>setRetry(n=>n+1)} style={styles.skip}><Text style={{color:colors.danger}}>{error} Retry</Text></LiquidPressable>}
  </View>;
}
const styles=StyleSheet.create({
 content:{flexGrow:1},
 heading:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 search:{borderWidth:borderWidths.hairline,borderRadius:radii.md,paddingHorizontal:spacing.sm,flexDirection:'row',alignItems:'center',gap:spacing.xs},
 clear:{minWidth:components.entry.progress.minHeight,minHeight:components.entry.progress.minHeight,alignItems:'center',justifyContent:'center'},
 row:{minHeight:components.entry.field.minHeight,borderWidth:borderWidths.hairline,borderRadius:radii.md,flexDirection:'row',alignItems:'center',gap:spacing.sm,padding:spacing.sm},
 icon:{width:components.entry.merchant.iconSurface,height:components.entry.merchant.iconSurface,borderRadius:radii.sm,alignItems:'center',justifyContent:'center'},
 skip:{minHeight:components.entry.progress.minHeight,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xs},
});
