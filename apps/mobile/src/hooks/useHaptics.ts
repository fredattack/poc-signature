import * as Haptics from 'expo-haptics';

const { ImpactFeedbackStyle, NotificationFeedbackType } = Haptics;

/** A phone without vibration must not break the action that triggers it. */
const ignoreFailure = (feedback: Promise<void>) => {
  feedback.catch(() => undefined);
};

const haptics = {
  triggerLight: () =>
    ignoreFailure(Haptics.impactAsync(ImpactFeedbackStyle.Light)),
  triggerMedium: () =>
    ignoreFailure(Haptics.impactAsync(ImpactFeedbackStyle.Medium)),
  triggerHeavy: () =>
    ignoreFailure(Haptics.impactAsync(ImpactFeedbackStyle.Heavy)),
  triggerSuccess: () =>
    ignoreFailure(Haptics.notificationAsync(NotificationFeedbackType.Success)),
  triggerWarning: () =>
    ignoreFailure(Haptics.notificationAsync(NotificationFeedbackType.Warning)),
  triggerError: () =>
    ignoreFailure(Haptics.notificationAsync(NotificationFeedbackType.Error)),
  triggerSelection: () => ignoreFailure(Haptics.selectionAsync()),
};

export type HapticsAPI = typeof haptics;

export const useHaptics = (): HapticsAPI => haptics;
