import { Redirect } from 'expo-router';
import { isOpeningAdDue, useIsOpeningAdKnown } from '@/lib/free-version';
import { useOnboardingStore } from '@/store/onboarding-store';

/**
 * First opening: the welcome screens. After that: the home page, sometimes
 * behind an ad. A link to another screen, as a widget would use, never comes
 * through here, so it never meets the ad.
 */
export default function Index() {
  const { isLoaded, isDone } = useOnboardingStore();
  const isAdKnown = useIsOpeningAdKnown();
  if (!isLoaded || !isAdKnown) {
    return null;
  }
  if (!isDone) {
    return <Redirect href="/welcome" />;
  }
  return (
    <Redirect href={isOpeningAdDue(Date.now()) ? '/opening-ad' : '/(tabs)'} />
  );
}
