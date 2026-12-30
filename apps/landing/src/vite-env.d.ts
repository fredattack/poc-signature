/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Address of the API, without /api/v1. The waitlist form needs it. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
