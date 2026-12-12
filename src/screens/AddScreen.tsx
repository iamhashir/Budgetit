import { ScreenShell } from './ScreenShell';
import { ExpenseForm } from '../components/expense/ExpenseForm';
export function AddScreen() {
  return <ScreenShell title="Add expense" compact responsiveEntry><ExpenseForm/></ScreenShell>;
}
