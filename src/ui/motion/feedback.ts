import * as Haptics from 'expo-haptics';

export type HapticFeedback = 'none' | 'selection' | 'light' | 'success' | 'error';

export function feedback(kind: HapticFeedback) {
  if (kind === 'none') return;
  const task = kind === 'selection' ? Haptics.selectionAsync()
    : kind === 'light' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    : Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  void task.catch(() => {});
}
export function tapFeedback() { feedback('selection'); }
export function successFeedback() { feedback('success'); }
