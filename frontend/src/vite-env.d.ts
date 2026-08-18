// vite-env.d.ts – ambient module declarations for Vite assets and env variables

declare module "*.svg" {
  const content: string;
  export default content;
}

declare module "*.png" {
  const src: string;
  export default src;
}

declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}

interface ImportMetaEnv {
  /** Base URL for the backend API – set via .env */
  VITE_API_BASE_URL: string;
  // Additional env vars can be added here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
