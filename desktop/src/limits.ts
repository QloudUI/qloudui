/*
 * Limits that more than one file enforces, in one place. A change here reaches the library, the import sheet, bundles and the server's checker.
 */
/** Themes in the library. */
export const LIBRARY_MAX = 50;
/** One picture inside a theme: the format already allows 50 MB (schema/theme.ts), so a bundle accepts the same (it took 25 MB before). */
export const IMAGE_MAX_BYTES = 50_000_000;
