import { useEffect, type PropsWithChildren } from 'react';
import { ConvexProvider } from 'convex/react';
import { convexClient } from './client';
import { cloudDemoEnabled, convexUrl } from './config';
import { startCloudSync } from './syncWorker';

export { convexUrl };
export const convexConfigured=Boolean(convexUrl);
export function ConvexClientProvider({children}:PropsWithChildren){
  useEffect(()=>cloudDemoEnabled?startCloudSync():undefined,[]);
  return <ConvexProvider client={convexClient}>{children}</ConvexProvider>;
}
