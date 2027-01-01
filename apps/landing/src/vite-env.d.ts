/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set in vite.config.ts */
  readonly VITE_APP_NAME: string;
  /** Address of the API, without /api/v1. The waitlist form needs it. */
  readonly VITE_API_URL?: string;
  /** Same address, for the invitation codes. Apart, so that they do not open the waitlist. */
  readonly VITE_INVITATIONS_API_URL?: string;
}

type LegalStrings = Record<
  import('./i18n/locales').Locale,
  Record<'privacy' | 'terms', string>
> | null;

/** Made by legal.ts */
declare module 'virtual:legal' {
  const titles: LegalStrings;
  export default titles;
}

declare module 'virtual:legal/texts' {
  const texts: LegalStrings;
  export default texts;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
