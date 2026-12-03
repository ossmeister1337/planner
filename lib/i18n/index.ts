import { et, type Dictionary } from "./et";

// Single place to switch the UI language. Later this can read a cookie or the URL.
export const t: Dictionary = et;
export const locale = t.locale;
