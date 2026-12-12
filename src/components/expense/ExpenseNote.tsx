import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { components,borderWidths,radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';

export function ExpenseNote({ value, onChange, disabled,embedded=false }: { value: string; onChange: (value: string) => void; disabled: boolean; embedded?:boolean }) {
  const { colors } = useDesignSystem();
  const [expanded, setExpanded] = useState(false);
  return <View style={[styles.card,embedded?styles.embedded:{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.border}]}>
    <LiquidPressable profile="subtle" highlightRadius={radii.md} disabled={disabled} accessibilityRole="button" accessibilityState={{expanded,disabled}} onPress={()=>setExpanded(v=>!v)} style={styles.row}>
      <Ionicons name={'document-text-outline'} size={components.entry.field.iconSize} color={colors.primary}/>
      <Text numberOfLines={1} style={{flex:1,color:value?colors.text:colors.mutedText,fontSize:components.entry.field.fontSize,fontWeight:'600'}}>{value&&!expanded?value:'Add a note (optional)'}</Text>
      <Ionicons name={expanded?'chevron-up':'chevron-down'} size={20} color={colors.mutedText}/>
    </LiquidPressable>
    {expanded && <TextInput accessibilityLabel="Expense note" editable={!disabled} value={value} onChangeText={onChange} underlineColorAndroid="transparent" multiline maxLength={160} placeholder="Additional details" placeholderTextColor={colors.mutedText} style={[styles.input,{color:colors.text,borderColor:colors.border}]} />}
  </View>;
}
const styles=StyleSheet.create({
  card:{borderWidth:borderWidths.hairline,borderRadius:radii.md,paddingHorizontal:spacing.md},
  embedded:{borderWidth:0},
  row:{flexDirection:'row',alignItems:'center',gap:spacing.sm,minHeight:components.entry.field.minHeight},
  input:{minHeight:components.entry.note.minHeight,borderTopWidth:borderWidths.hairline,paddingVertical:spacing.sm,fontSize:components.entry.merchant.inputSize,textAlignVertical:'top'},
});
