/** Android also hands the return of TikTok to the router: stay on the account. */
export const redirectSystemPath = ({ path }: { path: string }): string =>
  /^(signidol:\/\/)?\/?tiktok\b/.test(path) ? '/account' : path;
