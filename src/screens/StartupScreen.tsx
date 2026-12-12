import { ActivityIndicator,StyleSheet,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { radii,spacing,typography,useDesignSystem } from '../theme';
import { useReducedMotion } from '../ui/motion';

export function StartupScreen({iconsReady}:{iconsReady:boolean}){
  const {colors,mode}=useDesignSystem();
  const reduced=useReducedMotion();
  return <LinearGradient colors={colors.backgroundGradient} style={styles.root}>
    <StatusBar style={mode==='dark'?'light':'dark'}/>
    <View accessible accessibilityLabel="Budgetit, Loading" accessibilityRole="progressbar" style={styles.center}>
      <LinearGradient colors={colors.bubbleGradient} style={styles.mark}>
        {iconsReady?<Ionicons name="wallet-outline" size={40} color={colors.activeText}/>:<Text style={[styles.initial,{color:colors.activeText}]}>B</Text>}
      </LinearGradient>
      <Text style={[typography.screenTitle,{color:colors.text}]}>Budgetit</Text>
      <View style={styles.loading}>
        {!reduced&&<ActivityIndicator color={colors.primary}/>}
        <Text style={{color:colors.mutedText}}>Loading…</Text>
      </View>
    </View>
  </LinearGradient>;
}
const styles=StyleSheet.create({
  root:{flex:1,alignItems:'center',justifyContent:'center'},
  center:{alignItems:'center',gap:spacing.md,padding:spacing.lg},
  mark:{width:88,height:88,borderRadius:radii.xl,alignItems:'center',justifyContent:'center'},
  initial:{fontSize:40,fontWeight:'800'},
  loading:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
});
