import { formatTime, speak } from '..';

describe('formatTime', () => {
  const evening = new Date(2026, 11, 31, 21, 41);

  it('shows the time as the lock screen does', () => {
    speak('en');
    expect(formatTime(evening)).toBe('09:41');
    speak('de');
    expect(formatTime(evening)).toBe('21:41');
  });
});
