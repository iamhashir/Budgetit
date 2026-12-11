import { useEffect, useRef, type PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import { motion, radii, spacing, useDesignSystem } from '../../theme';
import { LiquidPressable } from './LiquidPressable';
import { useReducedMotion } from './MotionProvider';

type Props = PropsWithChildren<{ onEdit: () => void; onOpen: (row: SwipeableMethods) => void; onClose: (row: SwipeableMethods) => void }>;
export function LiquidSwipeRow({ children, onEdit, onOpen, onClose }: Props) {
  const {colors}=useDesignSystem();
  const reduced=useReducedMotion();
  const row=useRef<SwipeableMethods|null>(null);
  const closeCallback=useRef(onClose);
  closeCallback.current=onClose;
  useEffect(()=>{const instance=row.current;return()=>{if(instance)closeCallback.current(instance);};},[reduced]);
  if(reduced)return <>{children}</>;
  return <Swipeable ref={row} friction={motion.swipe.friction} rightThreshold={motion.swipe.threshold} overshootRight={false}
    containerStyle={styles.container}
    onSwipeableWillOpen={()=>{if(row.current)onOpen(row.current);}}
    onSwipeableClose={()=>{if(row.current)onClose(row.current);}}
    renderRightActions={(_progress,_translation,methods)=><View style={styles.actionWrap}>
      <LiquidPressable profile="capsule" highlightRadius={radii.md} containerStyle={styles.actionContainer} accessibilityRole="button" accessibilityLabel="Edit expense" onPress={()=>{methods.close();onEdit();}} style={[styles.action,{backgroundColor:colors.primarySoft}]}>
        <SymbolView name={{ios:'pencil',android:'edit',web:'edit'}} size={22} tintColor={colors.primary}/>
        <Text style={{color:colors.text,fontWeight:'700'}}>Edit</Text>
      </LiquidPressable>
    </View>}>
    {children}
  </Swipeable>;
}
const styles=StyleSheet.create({
  container:{borderRadius:radii.md},
  actionWrap:{width:88,paddingLeft:spacing.sm,justifyContent:'center'},
  actionContainer:{flex:1},
  action:{flex:1,borderRadius:radii.md,alignItems:'center',justifyContent:'center',gap:spacing.xs,minHeight:48,padding:spacing.xs},
});
