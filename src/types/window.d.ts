/**
 * Loads the Pagefind UI bundle on demand.
 *
 * The search bundle is ~570KB, so it is imported dynamically the first time
 * the modal is opened rather than on every page load. The inline script in
 * `PageFind.astro` awaits this before focusing the input.
 */
interface Window {
  __loadPagefind?: () => Promise<void>;
}
