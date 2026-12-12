// Only explicitly opted-in test builds use the public demo workspace.
const configuredUrl=process.env.EXPO_PUBLIC_CONVEX_URL;
export const convexUrl=configuredUrl||'https://hidden-lark-330.convex.cloud';
export const cloudDemoEnabled=process.env.EXPO_PUBLIC_BUDGETIT_DEMO_SYNC==='1'&&Boolean(configuredUrl);
