import { useEffect,useState } from 'react';
import { Keyboard,Platform } from 'react-native';

// Keep the absolute tab bar and its content reservation in sync.
export function useKeyboardVisible(){
  const [visible,setVisible]=useState(()=>Keyboard.isVisible());
  useEffect(()=>{
    const show=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillShow':'keyboardDidShow',()=>setVisible(true));
    const hide=Keyboard.addListener(Platform.OS==='ios'?'keyboardWillHide':'keyboardDidHide',()=>setVisible(false));
    return()=>{show.remove();hide.remove();};
  },[]);
  return visible;
}
