// `@pagefind/default-ui` ships no TypeScript declarations. An ambient
// declaration keeps `astro check` strict without an inline @ts-expect-error.
declare module "@pagefind/default-ui" {
  export interface PagefindUIOptions {
    element?: string | HTMLElement;
    bundlePath?: string;
    showImages?: boolean;
    excerptLength?: number;
    resetStyles?: boolean;
    focusOnSlash?: boolean;
    showSubResults?: boolean;
    translations?: Record<string, string>;
    /*
      `processResult` is called with the result data itself — the object
      `result.data()` resolves to — and its return value replaces that
      data. `svelte/result.svelte` is the reference: `data = await
      r.data(); data = process_result?.(data) ?? data;`
    */
    processResult?: (result: {
      url: string;
      meta: Record<string, string>;
      content: string;
      raw_content?: string;
      excerpt: string;
      sub_results: Array<{
        title: string;
        url: string;
        meta: Record<string, string>;
        content: string;
        raw_content?: string;
        excerpt: string;
      }>;
    }) => unknown;
  }

  export class PagefindUI {
    constructor(options?: PagefindUIOptions);
    triggerSearch(term: string): void;
    destroy(): void;
    destroy?: () => void;
  }
}
