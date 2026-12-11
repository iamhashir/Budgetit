import { useEffect, useRef, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, interpolate, Extrapolation } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, useDesignSystem } from '../../theme';
import { useReducedMotion, tapFeedback } from './feedback';
import { MotionPressable } from './MotionPressable';

export function ExpenseSheet({ visible, title, close, children }: { visible: boolean; title: string; close: () => void; children: ReactNode | ((dismiss: () => void) => ReactNode) }) {
  const { colors, mode } = useDesignSystem();
  const { height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const y = useSharedValue(height);
  const start = useSharedValue(0);
  const closing = useRef(false);
  useEffect(() => { if (!visible) { closing.current = false; y.value = height; } else if (reduced && !closing.current) { y.value = 0; } }, [visible, height, reduced, y]);
  const animateIn = () => { closing.current = false; y.value = reduced ? 0 : withSpring(0, { damping: 26, stiffness: 230, mass: 0.92 }); };
  const dismiss = () => {
    if (closing.current) return;
    closing.current = true;
    if (reduced) { close(); return; }
    y.value = withTiming(height, { duration: 210 }, finished => { if (finished) scheduleOnRN(close); });
  };
  const pan = Gesture.Pan().activeOffsetY(8)
    .onStart(() => { start.value = y.value; })
    .onUpdate(event => { y.value = Math.max(0, start.value + event.translationY); })
    .onEnd(event => {
      if (y.value > 105 || event.velocityY > 850) scheduleOnRN(dismiss);
      else y.value = reduced ? 0 : withSpring(0, { damping: 23, stiffness: 250 });
    })
    .onFinalize((_event, success) => { if (!success) y.value = reduced ? 0 : withSpring(0); });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const dim = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [0, height], [1, 0], Extrapolation.CLAMP) }));
  return <Modal visible={visible} transparent animationType="none" statusBarTranslucent navigationBarTranslucent onShow={animateIn} onRequestClose={dismiss}>
    <GestureHandlerRootView style={styles.root}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, dim, { backgroundColor: mode === 'dark' ? '#08090F55' : '#29213F24' }]}/>
      <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={dismiss} style={StyleSheet.absoluteFill}/>
      <Animated.View style={[styles.floating, slide, { borderColor: colors.glassBorder, backgroundColor: mode === 'dark' ? '#20222CEE' : '#F8F8FCF2', shadowColor: '#000' }]}>
        <LinearGradient pointerEvents="none" colors={mode === 'dark' ? ['#FFFFFF0D','#FFFFFF00','#00000012'] : ['#FFFFFFCC','#FFFFFF00','#B2A5D012']} style={StyleSheet.absoluteFill}/>
        <SafeAreaView edges={['bottom','left','right']} accessibilityViewIsModal style={styles.inner}>
          <GestureDetector gesture={pan}>
            <View collapsable={false} style={styles.dragArea}>
              <View style={[styles.handle, { backgroundColor: colors.mutedText }]}/>
              <Text accessibilityRole="header" style={[styles.title, { color: colors.mutedText }]}>{title}</Text>
            </View>
          </GestureDetector>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false} style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: spacing.sm }}>{typeof children === 'function' ? children(dismiss) : children}</ScrollView>
          <MotionPressable accessibilityRole="button" onPress={() => { tapFeedback(); dismiss(); }} style={[styles.done,{backgroundColor:colors.primary}]}>
            <Text style={{color:mode==='dark'?'#211B30':'#FFFFFF',fontSize:16,fontWeight:'700'}}>Done</Text>
          </MotionPressable>
        </SafeAreaView>
      </Animated.View>
    </GestureHandlerRootView>
  </Modal>;
}
const styles = StyleSheet.create({
  root:{flex:1,justifyContent:'flex-end',paddingHorizontal:10,paddingBottom:8},
  floating:{maxHeight:'91%',borderRadius:30,borderWidth:1,overflow:'hidden',elevation:18,shadowOffset:{width:0,height:12},shadowOpacity:0.28,shadowRadius:30},
  inner:{paddingHorizontal:18,paddingBottom:12,flexShrink:1},
  dragArea:{alignItems:'center',paddingTop:10,paddingBottom:8,minHeight:48},
  handle:{width:34,height:4,borderRadius:2,opacity:0.48,marginBottom:10},
  title:{fontSize:13,fontWeight:'600',letterSpacing:0.2},
  done:{minHeight:52,borderRadius:19,alignItems:'center',justifyContent:'center',marginTop:4},
});
