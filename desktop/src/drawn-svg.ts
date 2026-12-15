/*
 * A drawing from Claude, made safe to paint. It is SVG text from outside, so only shapes, paints and filters on the list below are
 * kept, nothing in it can point outside itself, and it is only ever painted to a PNG through an <img>, where a browser runs no scripts
 * and loads nothing. The PNG is what the theme keeps; the SVG is thrown away.
 */
const TAGS = new Set(["svg", "g", "defs", "title", "desc", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "linearGradient", "radialGradient", "stop", "clipPath", "mask", "pattern",
  "filter", "feBlend", "feColorMatrix", "feComponentTransfer", "feComposite", "feConvolveMatrix", "feDiffuseLighting", "feDisplacementMap", "feDistantLight", "feDropShadow", "feFlood", "feFuncA", "feFuncB", "feFuncG", "feFuncR",
  "feGaussianBlur", "feMerge", "feMergeNode", "feMorphology", "feOffset", "fePointLight", "feSpecularLighting", "feSpotLight", "feTile", "feTurbulence"]);
const MAX_SVG = 60_000, MAX_SHAPES = 2000;
/** Points outside the drawing: any url() that isn't a #name inside it. */
const outside = (v: string) => /url\((?![\s"']*#)|image-set|@import|\\/i.test(v);

/** The drawing at this size with everything not on the list taken out, or null when it isn't a drawing that can be used. */
export function cleanSvg(raw: unknown, w: number, h: number): string | null {
  if (typeof raw !== "string" || raw.length > MAX_SVG || /<!(doctype|entity)/i.test(raw)) return null;
  const from = raw.indexOf("<svg"), to = raw.lastIndexOf("</svg>");
  if (from < 0 || to < from) return null;
  const text = raw.slice(from, to + 6), named = /^<svg[^>]*\sxmlns\s*=/.test(text) ? text : text.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  const doc = new DOMParser().parseFromString(named, "image/svg+xml"), svg = doc.documentElement;
  if (doc.getElementsByTagName("parsererror").length || svg.localName !== "svg") return null;
  const all = [...svg.querySelectorAll("*")];
  if (!all.length || all.length > MAX_SHAPES) return null;
  for (const el of all) if (!TAGS.has(el.localName) || el.namespaceURI !== "http://www.w3.org/2000/svg") el.remove();
  for (const el of [svg, ...svg.querySelectorAll("*")]) for (const a of [...el.attributes]) {
    const link = a.localName === "href" && !a.value.trim().startsWith("#");
    if (link || /^on/i.test(a.localName) || outside(a.value)) el.removeAttributeNode(a);
  }
  if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", `0 0 ${parseFloat(svg.getAttribute("width") ?? "") || w} ${parseFloat(svg.getAttribute("height") ?? "") || h}`);
  svg.setAttribute("width", String(w)); svg.setAttribute("height", String(h));
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  return new XMLSerializer().serializeToString(svg);
}
