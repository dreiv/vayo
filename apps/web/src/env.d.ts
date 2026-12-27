/// <reference types="vite-plus/client" />

interface ImportMetaEnv {
  /** Origin of the API, e.g. `https://api.example.com`. Empty means same origin. */
  readonly VITE_API_URL?: string;
}

// For tools that do not read .vue files themselves (vue-tsc does). They cannot see the props,
// so any are allowed here, e.g. in story args; vue-tsc checks them against the component.
declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent<any, any, any>;
  export default component;
}
