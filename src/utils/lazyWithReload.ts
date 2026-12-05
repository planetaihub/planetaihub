import { lazy, type ComponentType } from 'react';

const RELOAD_KEY = 'planetai:chunk-reload';

/**
 * React.lazy that reloads the page once if a chunk fails to load, which happens
 * when a tab was left open across a new deployment.
 */
export function lazyWithReload<T extends ComponentType<any>>(
  load: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      const mod = await load();
      try {
        sessionStorage.removeItem(RELOAD_KEY);
      } catch {}
      return mod;
    } catch (error) {
      let canReload = false;
      try {
        canReload = navigator.onLine && !sessionStorage.getItem(RELOAD_KEY);
        if (canReload) sessionStorage.setItem(RELOAD_KEY, '1');
      } catch {}
      if (canReload) {
        window.location.reload();
        return new Promise<never>(() => {});
      }
      throw error;
    }
  });
}
