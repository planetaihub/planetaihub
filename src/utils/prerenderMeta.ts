const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Returns a copy of the built index.html with page-specific title, description and URL. */
export function applyPageMeta(
  html: string,
  page: { title: string; description: string; url: string }
): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = escapeHtml(page.url);
  const setAttr = (source: string, tag: string, value: string) =>
    source.replace(new RegExp(`(${tag}")[^"]*(")`), (_m, a, b) => a + value + b);

  let out = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`);
  out = setAttr(out, 'name="description" content=', description);
  out = setAttr(out, 'property="og:title" content=', title);
  out = setAttr(out, 'property="og:description" content=', description);
  out = setAttr(out, 'property="og:url" content=', url);
  out = setAttr(out, 'rel="canonical" href=', url);
  return out;
}
