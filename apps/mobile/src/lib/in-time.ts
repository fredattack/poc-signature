/** Did it come in time? When it fails, the answer does not wait for the end. */
export const comesInTime = async (
  loading: Promise<unknown>,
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
