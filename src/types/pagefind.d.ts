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
    processResult?: (args: {
      searchResult: unknown;
      result: {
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
      };
    }) => unknown;
  }

  export class PagefindUI {
    constructor(options?: PagefindUIOptions);
    triggerSearch(term: string): void;
    destroy(): void;
    destroy?: () => void;
  }
}
