import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from '../database/schema';
import type { Month } from '../services/spending';

export type RootTabParamList = { Home: undefined; Add: undefined; Settings: undefined };
export type RootStackParamList = {
  Tabs: NavigatorScreenParams<RootTabParamList> | undefined;
  Transactions: { period: Month; category: Category | null; day?:string };
  EditExpense: { id: string; repeat?:boolean };
};
