import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useState } from 'react';
import { StyleSheet,Text,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScreenShell } from './ScreenShell';
import { CategoryManager } from '../components/expense/CategoryManager';
import { useCategories } from '../hooks/useCategories';
import { LiquidPressable } from '../ui/motion';
import { radii,spacing,useDesignSystem } from '../theme';

export function SettingsScreen({navigation}: NativeStackScreenProps<RootStackParamList,'Settings'>){
  const {colors}=useDesignSystem();
  const {categories,ready,error,retry}=useCategories();
  const [visible,setVisible]=useState(false);
  return <ScreenShell title="Settings" compact standalone onBack={()=>navigation.goBack()}>
    <LiquidPressable profile="standard" accessibilityRole="button" accessibilityLabel="Manage categories" disabled={!ready} onPress={()=>setVisible(true)}
      style={[styles.row,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
      <View style={[styles.icon,{backgroundColor:colors.primarySoft}]}><Ionicons name="pricetags-outline" size={24} color={colors.primary}/></View>
      <View style={{flex:1}}><Text style={{color:colors.text,fontSize:16,fontWeight:'800'}}>Categories</Text><Text style={{color:colors.mutedText}}>{ready?categories.length+' active categories':'Loading…'}</Text></View>
      <Ionicons name="chevron-forward" size={20} color={colors.mutedText}/>
    </LiquidPressable>
    {error&&<LiquidPressable profile="subtle" onPress={retry} accessibilityRole="button" style={styles.row}><Text style={{color:colors.danger}}>Unable to load categories · Retry</Text></LiquidPressable>}
    <CategoryManager visible={visible} categories={categories} close={()=>setVisible(false)}/>
  </ScreenShell>;
}
const styles=StyleSheet.create({
 row:{minHeight:64,flexDirection:'row',alignItems:'center',gap:spacing.md,padding:spacing.md,borderRadius:radii.lg,borderWidth:1},
 icon:{width:44,height:44,borderRadius:radii.md,alignItems:'center',justifyContent:'center'},
});
