import { comesInTime } from '../opening-ad';

const after = (delay: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, delay));

describe('waiting for the ad in full page', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows an ad that comes before the limit', async () => {
    const answer = comesInTime(after(1900), 2000);
    await jest.advanceTimersByTimeAsync(1900);
    await expect(answer).resolves.toBe(true);
  });

  it('opens the app at the limit when the ad is late', async () => {
    const answer = comesInTime(after(5000), 2000);
    await jest.advanceTimersByTimeAsync(2000);
    await expect(answer).resolves.toBe(false);
  });

  it('opens the app at once when there is no ad', async () => {
    await expect(
      comesInTime(Promise.reject(new Error('no ad')), 2000)
    ).resolves.toBe(false);
    expect(jest.getTimerCount()).toBe(0);
  });
});
