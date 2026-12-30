/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set in vite.config.ts */
  readonly VITE_APP_NAME: string;
  /** Address of the API, without /api/v1. The waitlist form needs it. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
