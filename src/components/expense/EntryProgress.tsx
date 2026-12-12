import { StyleSheet,Text,View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { components,radii,spacing,useDesignSystem } from '../../theme';
import { LiquidPressable } from '../../ui/motion';

export const entryStages=['amount','merchant','category'] as const;
export type EntryStage=typeof entryStages[number];
const labels=['Amount','Merchant','Category'] as const;
export function EntryProgress({stage,disabled,onChange}:{stage:EntryStage;disabled:boolean;onChange:(stage:EntryStage)=>void}){
  const {colors}=useDesignSystem();
  const active=entryStages.indexOf(stage);
  return <View style={styles.row} accessibilityLabel={'Step '+(active+1)+' of '+entryStages.length}>
    {entryStages.map((item,index)=>{
      const current=index===active,done=index<active;
      return <LiquidPressable key={item} containerStyle={styles.segment} profile="subtle" highlightRadius={radii.sm}
        accessibilityRole="button" accessibilityLabel={'Step '+(index+1)+', '+labels[index]+(done?', completed':'')}
        accessibilityState={{selected:current,disabled:disabled||!done}} disabled={disabled||!done} onPress={()=>onChange(item)} style={styles.step}>
        <View style={[styles.track,{backgroundColor:colors.border}]}>
          {(current||done)&&<LinearGradient colors={colors.bubbleGradient} start={{x:0,y:0}} end={{x:1,y:0}} style={StyleSheet.absoluteFill}/>}
        </View>
        <View style={styles.labelRow}>
          {done&&<Ionicons name="checkmark" size={components.entry.progress.labelSize} color={colors.primary}/>}
          <Text style={{fontSize:components.entry.progress.labelSize,fontWeight:current?'800':'600',color:current||done?colors.primary:colors.mutedText}}>{labels[index]}</Text>
        </View>
      </LiquidPressable>;
    })}
  </View>;
}
const styles=StyleSheet.create({
 row:{flexDirection:'row',gap:spacing.sm},
 segment:{flex:1,minWidth:0},
 step:{minHeight:components.entry.progress.minHeight,justifyContent:'center',gap:spacing.xs},
 track:{height:components.entry.progress.trackHeight,borderRadius:radii.pill,overflow:'hidden'},
 labelRow:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.xxs,flexWrap:'wrap'},
});
