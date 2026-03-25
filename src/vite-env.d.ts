/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Full API root including `/api`, e.g. `http://localhost:8000/api` or production URL */
  readonly VITE_API_BASE_URL?: string;
}
