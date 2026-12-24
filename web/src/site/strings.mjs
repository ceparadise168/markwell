/* Applies a function to every string in a content file, however deeply it
   sits: used by the languages whose typography is set when the file loads
   (apostrophes in English, non-breaking spaces in French). */

export function mapStrings(value, fn) {
  if (typeof value === "string") return fn(value);
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, fn));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, mapStrings(v, fn)]));
  return value;
}
