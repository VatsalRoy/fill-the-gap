// Turns a CSS string like "color: #fff; font-size: 14px" into a React style object.
// The design was written with plain CSS strings, so this keeps the components close to it.
const cache = new Map();

export function css(str) {
  if (!str) return undefined;
  let obj = cache.get(str);
  if (obj) return obj;
  obj = {};
  for (const decl of str.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop) continue;
    const key = prop.startsWith("--")
      ? prop
      : prop.replace(/^-(webkit|moz|ms)-/, (_, p) => p[0].toUpperCase() + p.slice(1) + "-")
            .replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    obj[key] = value;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(str, obj);
  return obj;
}