import { NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { MotionProvider } from './src/ui/motion';
import { View } from 'react-native';
import { AppHeader } from './src/navigation/AppHeader';
import type { RootStackParamList } from './src/navigation/types';
import { AppNavigator } from './src/navigation/AppNavigator';
import { ConvexClientProvider } from './src/convex/ConvexClientProvider';
import {
  budgetDarkTheme,
  budgetLightTheme,
  useDesignSystem,
} from './src/theme';

export default function App() {
  const designSystem = useDesignSystem();
  const isDark = designSystem.mode === 'dark';
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const openSettings = () => {
    if (navigationRef.isReady() && navigationRef.getCurrentRoute()?.name !== 'Settings') {
      navigationRef.navigate('Settings');
    }
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <MotionProvider>
          <ConvexClientProvider>
            <NavigationContainer ref={navigationRef} theme={isDark ? budgetDarkTheme : budgetLightTheme}>
              <StatusBar style={isDark ? 'light' : 'dark'} />
              <View style={{ flex: 1, backgroundColor: designSystem.colors.background }}>
                <AppHeader onSettings={openSettings} />
                <AppNavigator />
              </View>
            </NavigationContainer>
          </ConvexClientProvider>
        </MotionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
