import { StyleSheet,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { components,useDesignSystem } from '../../theme';

// Soft, static light fields, not hard-edged discs or expensive live blur.
export function EntryBackdrop(){
  const {colors}=useDesignSystem();
  const m=colors.material;
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
    <LinearGradient colors={m.backdrop} style={StyleSheet.absoluteFill}/>
    <LinearGradient colors={m.ambientPurple} locations={components.material.ambientStops} start={{x:1,y:0}} end={{x:0,y:0.65}} style={StyleSheet.absoluteFill}/>
    <LinearGradient colors={m.ambientPink} locations={components.material.ambientStops} start={{x:0,y:1}} end={{x:1,y:0.35}} style={StyleSheet.absoluteFill}/>
    <LinearGradient colors={m.scrim} locations={components.material.scrimStops} start={{x:0,y:0.5}} end={{x:1,y:0.5}} style={StyleSheet.absoluteFill}/>
  </View>;
}
