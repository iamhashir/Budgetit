import { StyleSheet,View,type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { components,useDesignSystem } from '../../theme';
import type { GlassMaterial } from '../../theme/tokens/material';

// Applied to the existing surface itself, not an extra interactive wrapper.
type Depth=keyof typeof components.material.depth;
export function materialShadow(material:GlassMaterial,depth:Depth='control'):ViewStyle{
  const token=components.material.depth[depth];
  return {shadowColor:material.shadow,shadowOffset:{width:0,height:token.y},
    shadowOpacity:material.shadowOpacity,shadowRadius:token.radius,elevation:token.elevation};
}
export function glassSurface(material:GlassMaterial,radius:number,edge:string=material.edge,depth:Depth='control'):ViewStyle{
  return {backgroundColor:material.base,borderColor:edge,borderWidth:components.material.edgeWidth,borderRadius:radius,
    ...materialShadow(material,depth)};
}
export function GlassFinish({radius,selected=false,accent=false}:{radius:number;selected?:boolean;accent?:boolean}){
  const {colors}=useDesignSystem();
  const m=colors.material;
  return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill,{borderRadius:radius,overflow:'hidden'}]}>
    <LinearGradient colors={accent?[m.actionHighlight,colors.transparent]:selected?m.selected:m.raised} start={{x:0,y:0}} end={{x:0,y:1}} style={StyleSheet.absoluteFill}/>
    {!accent&&<View style={[styles.rim,{borderRadius:radius,borderColor:m.highlight}]}/>}
  </View>;
}
const styles=StyleSheet.create({rim:{...StyleSheet.absoluteFill,borderTopWidth:components.material.edgeWidth}});
