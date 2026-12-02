export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function subscribeReducedMotion(callback: (reduced: boolean) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const listener = (event: MediaQueryListEvent) => callback(event.matches);

  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }
  return () => {};
}

export function resolveContainer(target?: HTMLElement | string | null): HTMLElement {
  if (typeof document === 'undefined') {
    throw new Error('Snowies requires a browser DOM environment.');
  }
  if (!target) return document.body;
  if (typeof target === 'string') {
    return document.querySelector<HTMLElement>(target) ?? document.body;
  }
  return target;
}
