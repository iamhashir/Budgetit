import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useReducedMotion } from '../ui/motion';
import { useDesignSystem } from '../theme';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { EditExpenseScreen } from '../screens/EditExpenseScreen';
import type { RootStackParamList, RootTabParamList } from './types';
export type { RootTabParamList } from './types';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { AddScreen } from '../screens/AddScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { InsightsScreen } from '../screens/InsightsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { GlassTabBar } from './GlassTabBar';


const Tab = createBottomTabNavigator<RootTabParamList>();

function Tabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: {
          backgroundColor: 'transparent',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarAccessibilityLabel: 'Home' }}
      />
      <Tab.Screen
        name="Add"
        component={AddScreen}
        options={{ tabBarAccessibilityLabel: 'Add' }}
      />
      <Tab.Screen
        name="Insights"
        component={InsightsScreen}
        options={{ tabBarAccessibilityLabel: 'Insights' }}
      />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator<RootStackParamList>();
export function AppNavigator() {
  const reduced = useReducedMotion();
  const { colors } = useDesignSystem();
  return <Stack.Navigator screenOptions={{headerShown:false, animation:reduced?'none':'default', gestureEnabled:!reduced, contentStyle:{backgroundColor:colors.background}}}>
    <Stack.Screen name="Tabs" component={Tabs}/>
    <Stack.Screen name="Settings" component={SettingsScreen}/>
    <Stack.Screen name="Transactions" component={TransactionsScreen}/>
    <Stack.Screen name="EditExpense" component={EditExpenseScreen}/>
  </Stack.Navigator>;
}
