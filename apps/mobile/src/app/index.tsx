import { Redirect } from 'expo-router';
import { useOnboardingStore } from '@/store/onboarding-store';

/** First opening: the welcome screens. After that: the home page. */
export default function Index() {
  const { isLoaded, isDone } = useOnboardingStore();
  if (!isLoaded) {
    return null;
  }
  return <Redirect href={isDone ? '/(tabs)' : '/welcome'} />;
}
