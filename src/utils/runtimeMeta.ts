/** Updates title, description, social tags and canonical link in the live page. */
export function setPageMeta(page: { title: string; description: string; path: string }): void {
  if (typeof document === 'undefined') return;
  document.title = page.title;
  const setMeta = (attr: string, key: string, value: string) => {
    let el = document.querySelector(`meta[${attr}="${key}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };
  const url = `https://planetaihub.com${page.path}`;
  setMeta('name', 'description', page.description);
  setMeta('property', 'og:title', page.title);
  setMeta('property', 'og:description', page.description);
  setMeta('property', 'og:url', url);
  setMeta('name', 'twitter:title', page.title);
  setMeta('name', 'twitter:description', page.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
}
