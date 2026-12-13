import { useState } from 'react';
import { ScreenShell } from './ScreenShell';
import { ExpenseForm } from '../components/expense/ExpenseForm';
import { TabSwipeScreen } from '../ui/motion';
export function AddScreen() {
  const [swipeBlocked,setSwipeBlocked]=useState(true);
  return <TabSwipeScreen disabled={swipeBlocked}><ScreenShell title="Add expense" compact responsiveEntry><ExpenseForm onSwipeBlockedChange={setSwipeBlocked}/></ScreenShell></TabSwipeScreen>;
}
