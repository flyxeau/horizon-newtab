import words from "./translations.json";
const supported = ["fr", "en", "es", "de"];
const pref = localStorage.horizonLanguage;
export const locale = supported.includes(pref)
  ? pref
  : navigator.languages
      .map((l) => l.split("-")[0])
      .find((l) => supported.includes(l)) || "en";
const index = supported.indexOf(locale) - 1;
export function t(text) {
  if (index < 0) return text;
  const key = text.trim().replace(/\s+/g, " ");
  const translated = words[key]?.[index];
  return translated ? text.replace(text.trim(), () => translated) : text;
}
// Translate only the static page and template contents, before inserting profile data.
export function translate(root) {
  if (root === document) document.documentElement.lang = locale;
  if (index < 0) return;
  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
  );
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 3) {
      if (node.data.trim()) node.data = t(node.data);
      continue;
    }
    for (const name of ["placeholder", "title", "aria-label"])
      if (node.hasAttribute(name))
        node.setAttribute(name, t(node.getAttribute(name)));
    if (node.tagName === "TEMPLATE") translate(node.content);
  }
}
