/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_WS_URL: string
  // add more env variables types here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}