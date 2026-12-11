import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';

export function ExpenseNote({ value, onChange, disabled }: { value: string; onChange: (value: string) => void; disabled: boolean }) {
  const { colors } = useDesignSystem();
  const [expanded, setExpanded] = useState(false);
  return <View style={[styles.card,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
    <LiquidPressable profile="subtle" highlightRadius={radii.md} disabled={disabled} accessibilityRole="button" accessibilityState={{expanded,disabled}} onPress={()=>setExpanded(v=>!v)} style={styles.row}>
      <SymbolView name={{ios:'note.text',android:'notes',web:'notes'}} size={20} tintColor={colors.primary}/>
      <Text numberOfLines={1} style={{flex:1,color:value?colors.text:colors.mutedText,fontSize:15,fontWeight:'600'}}>{value&&!expanded?value:'Add a note (optional)'}</Text>
      <SymbolView name={expanded?{ios:'chevron.up',android:'expand_less',web:'expand_less'}:{ios:'chevron.down',android:'expand_more',web:'expand_more'}} size={20} tintColor={colors.mutedText}/>
    </LiquidPressable>
    {expanded && <TextInput accessibilityLabel="Expense note" editable={!disabled} value={value} onChangeText={onChange} multiline maxLength={160} placeholder="What was this for?" placeholderTextColor={colors.mutedText} style={[styles.input,{color:colors.text,borderColor:colors.border}]} />}
  </View>;
}
const styles=StyleSheet.create({
  card:{borderWidth:1,borderRadius:radii.md,paddingHorizontal:spacing.md},
  row:{flexDirection:'row',alignItems:'center',gap:spacing.sm,minHeight:50},
  input:{minHeight:76,borderTopWidth:1,paddingVertical:spacing.sm,fontSize:16,textAlignVertical:'top'},
});
