import { createContext,useContext,useEffect,useState,type PropsWithChildren } from 'react';
import { ConvexProvider } from 'convex/react';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getDatabase } from '../database/client';
import { convexClient } from './client';
import { cloudDemoEnabled,convexUrl } from './config';
import { startCloudSync } from './syncWorker';
import { StartupScreen } from '../screens/StartupScreen';

const INITIAL_SYNC_WAIT_MS=5000;
const InitialSyncContext=createContext(false);
export const useInitialCloudPending=()=>useContext(InitialSyncContext);
export { convexUrl };
export const convexConfigured=Boolean(convexUrl);
export function ConvexClientProvider({children}:PropsWithChildren){
  const [fontsLoaded,fontError]=useFonts(Ionicons.font);
  const [ready,setReady]=useState(false);
  const [pending,setPending]=useState(cloudDemoEnabled);
  useEffect(()=>{
    let alive=true;
    let stop:(()=>void)|undefined;
    let deadline:ReturnType<typeof setTimeout>|undefined;
    const showApp=()=>{if(alive)setReady(true);};
    const snapshotReady=()=>{
      if(!alive)return;
      if(deadline)clearTimeout(deadline);
      setPending(false);
      showApp();
    };
    void getDatabase().then(async db=>{
      if(!alive)return;
      if(!cloudDemoEnabled){showApp();return;}
      const cached=await db.getFirstAsync('SELECT id FROM cloud_bootstrap WHERE id=1');
      if(!alive)return;
      if(cached)snapshotReady();
      else deadline=setTimeout(showApp,INITIAL_SYNC_WAIT_MS);
      stop=startCloudSync(snapshotReady);
    }).catch(()=>{if(alive&&cloudDemoEnabled&&!stop)stop=startCloudSync(snapshotReady);showApp();});
    return()=>{alive=false;if(deadline)clearTimeout(deadline);stop?.();};
  },[]);
  return <ConvexProvider client={convexClient}><InitialSyncContext.Provider value={pending}>
    {ready&&(fontsLoaded||fontError)?children:<StartupScreen iconsReady={fontsLoaded}/>}
  </InitialSyncContext.Provider></ConvexProvider>;
}
