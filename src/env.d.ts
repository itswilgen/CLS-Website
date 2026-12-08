/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Web3Forms access key for the booking form. Empty: the form says it is not connected yet. */
  readonly VITE_WEB3FORMS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
