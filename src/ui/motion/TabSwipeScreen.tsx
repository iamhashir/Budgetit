import { useRef,type PropsWithChildren } from 'react';
import { Keyboard,StyleSheet,View } from 'react-native';
import { TabActions,useIsFocused,useNavigation,useRoute } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Gesture,GestureDetector } from 'react-native-gesture-handler';
import type { RootTabParamList } from '../../navigation/types';
import { resolveTabSwipe } from '../../navigation/tabSwipe';
import { useKeyboardVisible } from '../../hooks/useKeyboardVisible';
import { motion } from '../../theme';
import { tapFeedback } from './feedback';

// Only wrap root tab scenes, not transaction swipe rows or standalone stacks.
// Native modal sheets are outside this gesture's hit region.
export function TabSwipeScreen({children,disabled=false}:PropsWithChildren<{disabled?:boolean}>){
  const navigation=useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const route=useRoute();
  const focused=useIsFocused();
  const keyboardVisible=useKeyboardVisible();
  const blocked=disabled||keyboardVisible||!focused;
  const latest=useRef(blocked);
  latest.current=blocked;
  const last=useRef(0);
  const p=motion.tabSwipe;
  const pan=Gesture.Pan()
    .enabled(!blocked)
    .activeOffsetX([-p.activation,p.activation])
    .failOffsetY([-p.verticalFail,p.verticalFail])
    .maxPointers(1)
    .runOnJS(true)
    .onEnd((event,success)=>{
      if(!success||latest.current||Keyboard.isVisible()||!navigation.isFocused())return;
      const state=navigation.getState();
      if(state.routes[state.index]?.key!==route.key)return;
      const index=resolveTabSwipe(state.index,state.routes.length,event.translationX,event.translationY,event.velocityX);
      const target=state.routes[index];
      if(!target||index===state.index||Date.now()-last.current<motion.interaction.rapidTapGuardMs)return;
      const press=navigation.emit({type:'tabPress',target:target.key,canPreventDefault:true});
      if(press.defaultPrevented)return;
      last.current=Date.now();
      tapFeedback();
      navigation.dispatch({...TabActions.jumpTo(target.name),target:state.key});
    });
  return <GestureDetector gesture={pan}><View collapsable={false} style={styles.scene}>{children}</View></GestureDetector>;
}
const styles=StyleSheet.create({scene:{flex:1}});
