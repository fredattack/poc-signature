/** Android also hands the return of Facebook and TikTok to the router: stay on the account. */
export const redirectSystemPath = ({ path }: { path: string }): string =>
  /^(signidol:\/\/)?\/?(facebook|tiktok)\b/.test(path) ? '/account' : path;
