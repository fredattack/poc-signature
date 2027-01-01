import { isYounger, readBirthDate, toDay } from '../birth-date';

const NOW = new Date(2027, 5, 18);

describe('birth date', () => {
  it('reads only the days that exist', () => {
    expect(readBirthDate('29', '2', '2008', NOW)).not.toBeNull();
    expect(readBirthDate('29', '2', '2009', NOW)).toBeNull();
    expect(readBirthDate('31', '4', '1990', NOW)).toBeNull();
    expect(readBirthDate('1', '13', '1990', NOW)).toBeNull();
    expect(readBirthDate('', '', '', NOW)).toBeNull();
    expect(readBirthDate('1', '1', '90', NOW)).toBeNull();
    expect(readBirthDate('19', '6', '2027', NOW)).toBeNull();
  });

  it('counts the age to the day', () => {
    expect(isYounger(new Date(2014, 5, 18), 13, NOW)).toBe(false);
    expect(isYounger(new Date(2014, 5, 19), 13, NOW)).toBe(true);
  });

  it('writes the day of the phone, not the one in Greenwich', () => {
    expect(toDay(new Date(1990, 0, 5))).toBe('1990-01-05');
  });
});
