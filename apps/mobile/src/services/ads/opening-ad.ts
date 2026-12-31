// The ad in full page, asked for when the app opens

/** Stands for the download until the ad service is in the app. */
const SAMPLE_DELAY = 1000;

/** Resolves once the ad can be shown; rejects when there is none. */
export const loadOpeningAd = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, SAMPLE_DELAY));

/** Did it come in time? Without an ad, the answer does not wait for the end. */
export const comesInTime = async (
  loading: Promise<void>,
  wait: number
): Promise<boolean> => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), wait);
  });
  try {
    return await Promise.race([loading.then(() => true), limit]);
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};
