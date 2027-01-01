/** Youngest age allowed among the fans; the server checks it too. */
export const MIN_AGE = 13;

const yearsBefore = (years: number, now: Date) =>
  new Date(now.getFullYear() - years, now.getMonth(), now.getDate());

/** The three fields as a day that exists, or null. */
export const readBirthDate = (
  day: string,
  month: string,
  year: string,
  now = new Date()
): Date | null => {
  const [d, m, y] = [Number(day), Number(month), Number(year)];
  const date = new Date(y, m - 1, d);
  const exists =
    y > 1900 &&
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d;
  return exists && date <= now ? date : null;
};

export const isYounger = (birth: Date, age: number, now = new Date()) =>
  birth > yearsBefore(age, now);

/** As the server reads it, whatever the time zone of the phone. */
export const toDay = (date: Date): string =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
