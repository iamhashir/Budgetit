import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView, type BottomSheetBackdropProps } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motion, radii, spacing, useDesignSystem } from '../../theme';
import { useReducedMotion } from './MotionProvider';

export type SheetProfile = keyof typeof motion.sheet.snapPoints;
type Props = PropsWithChildren<{
  visible: boolean;
  onDismiss: () => void;
  onClosed?: () => void;
  dismissEnabled?: boolean;
  profile?: SheetProfile;
  header?: React.ReactNode;
  overlay?: {content:React.ReactNode;onBack:()=>void};
}>;

// Native Modal keeps Back handling and accessibility isolation. Gorhom owns
// the sheet's movement, scroll coordination, backdrop and velocity physics.
export function MotionSheet({visible,onDismiss,onClosed,dismissEnabled=true,profile='standard',header,overlay,children}:Props) {
  const {colors}=useDesignSystem();
  const reduced=useReducedMotion();
  const insets=useSafeAreaInsets();
  const sheet=useRef<BottomSheet>(null);
  const [mounted,setMounted]=useState(visible);
  const latest=useRef({visible,onDismiss,onClosed,dismissEnabled,overlay});
  latest.current={visible,onDismiss,onClosed,dismissEnabled,overlay};
  const closed=useRef(false);
  const wasMounted=useRef(mounted);
  const snapPoints=useMemo(()=>[...motion.sheet.snapPoints[profile]],[profile]);
  const closeRequested=useRef(false);
  const opened=useRef(false);
  const finish=useCallback(()=>{
    if(closed.current)return;
    if(!opened.current && latest.current.visible && !closeRequested.current)return;
    // A pan/backdrop close originates inside the library, not the parent.
    if(latest.current.visible&&!latest.current.dismissEnabled){
      sheet.current?.snapToIndex(0);return;
    }
    closed.current=true;
    if(latest.current.visible)latest.current.onDismiss();
    setMounted(false);
  },[]);
  useEffect(()=>{
    if(visible&&!mounted&&!closed.current){
      closeRequested.current=false;
      opened.current=false;
      setMounted(true);
    }else if(!visible&&mounted){
      closeRequested.current=true;
      if(opened.current)sheet.current?.forceClose();else finish();
    }
    if(!visible&&!mounted){
      if(wasMounted.current){wasMounted.current=false;latest.current.onClosed?.();}
      closed.current=false;
    }
    if(mounted)wasMounted.current=true;
  },[visible,mounted,finish]);
  const requestClose=useCallback(()=>{
    if(latest.current.visible&&latest.current.overlay){latest.current.overlay.onBack();return;}
    if(!latest.current.visible||!latest.current.dismissEnabled||closeRequested.current)return;
    closeRequested.current=true;
    latest.current.onDismiss();
  },[]);
  const backdrop=useCallback((props:BottomSheetBackdropProps)=><BottomSheetBackdrop {...props}
    appearsOnIndex={0} disappearsOnIndex={-1} opacity={motion.sheet.backdropOpacity}
    pressBehavior={dismissEnabled?'close':'none'} enableTouchThrough={false}/>,[dismissEnabled]);
  return <Modal transparent animationType="none" visible={mounted} onRequestClose={requestClose}>
    {mounted&&<GestureHandlerRootView style={styles.root}>
      <View style={styles.root} accessibilityViewIsModal>
        <View style={styles.root} pointerEvents={overlay?'none':'auto'} importantForAccessibility={overlay?'no-hide-descendants':'auto'} accessibilityElementsHidden={Boolean(overlay)}>
        <BottomSheet ref={sheet} index={0} snapPoints={snapPoints} enableDynamicSizing={false}
          animateOnMount={!reduced} overrideReduceMotion={reduced?ReduceMotion.Always:ReduceMotion.System}
          enablePanDownToClose={dismissEnabled&&!reduced}
          enableHandlePanningGesture={dismissEnabled&&!reduced}
          enableContentPanningGesture={dismissEnabled&&!reduced}
          overDragResistanceFactor={motion.sheet.resistance}
          keyboardBehavior="interactive" keyboardBlurBehavior="restore" android_keyboardInputMode="adjustResize"
          topInset={insets.top} onChange={index=>{if(index>=0)opened.current=true;}} onClose={finish}
          backdropComponent={backdrop}
          backgroundStyle={{backgroundColor:profile==='details'?colors.material.base:colors.surface,borderTopLeftRadius:radii.lg,borderTopRightRadius:radii.lg,borderWidth:1,borderColor:profile==='details'?colors.material.edge:colors.border}}
          handleStyle={{height:motion.sheet.handleHeight,justifyContent:'center'}}
          handleIndicatorStyle={{backgroundColor:colors.mutedText,width:36,height:4}}>
          <BottomSheetScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} stickyHeaderIndices={header?[0]:undefined}
            contentContainerStyle={{paddingHorizontal:spacing.lg,paddingBottom:Math.max(insets.bottom,spacing.md)+spacing.md}}>
            {header&&<View style={{backgroundColor:profile==='details'?colors.material.base:colors.surface}}>{header}</View>}{children}
          </BottomSheetScrollView>
        </BottomSheet>
        </View>
        {overlay?.content}
      </View>
    </GestureHandlerRootView>}
  </Modal>;
}
const styles=StyleSheet.create({root:{flex:1}});
