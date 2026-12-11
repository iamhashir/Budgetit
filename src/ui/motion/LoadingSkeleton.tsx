import { StyleSheet, View } from 'react-native';
import { radii, spacing, useDesignSystem } from '../../theme';
export function LoadingSkeleton({kind='dashboard'}:{kind?:'dashboard'|'list'}){
  const {colors}=useDesignSystem();
  return <View accessible accessibilityLabel="Loading expenses" accessibilityState={{busy:true}} style={styles.stack}>
    {kind==='dashboard'&&<View style={[styles.hero,{backgroundColor:colors.surfaceGlassStrong,borderColor:colors.glassBorder}]}>
      <View style={[styles.label,{backgroundColor:colors.primarySoft}]}/>
      <View style={[styles.value,{backgroundColor:colors.primarySoft}]}/>
      <View style={styles.bars}>{Array.from({length:24},(_,i)=><View key={i} style={[styles.bar,{backgroundColor:colors.border,height:12+(i%5)*10}]}/>)}</View>
    </View>}
    {Array.from({length:3},(_,i)=><View key={i} style={[styles.row,{backgroundColor:colors.surfaceGlass,borderColor:colors.border}]}>
      <View style={[styles.icon,{backgroundColor:colors.primarySoft}]}/><View style={{flex:1,gap:spacing.sm}}><View style={[styles.label,{backgroundColor:colors.primarySoft}]}/><View style={[styles.short,{backgroundColor:colors.border}]}/></View>
    </View>)}
  </View>;
}
const styles=StyleSheet.create({stack:{gap:spacing.sm},hero:{borderWidth:1,borderRadius:radii.lg,padding:spacing.md,gap:spacing.md},label:{height:12,width:'45%',borderRadius:radii.pill},value:{height:36,width:'72%',borderRadius:radii.sm},bars:{height:76,flexDirection:'row',alignItems:'flex-end',gap:spacing.xxs},bar:{flex:1,borderRadius:radii.sm},row:{minHeight:64,borderWidth:1,borderRadius:radii.md,padding:spacing.sm,gap:spacing.sm,flexDirection:'row',alignItems:'center'},icon:{width:40,height:40,borderRadius:radii.sm},short:{height:9,width:'30%',borderRadius:radii.pill}});
