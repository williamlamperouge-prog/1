/**
 * Shared singleton ResizeObserver pool for CardDescription instances so large
 * catalogs do not allocate hundreds of independent ResizeObserver objects.
 */

type ResizeCallback = () => void;

const callbacks = new WeakMap<Element, ResizeCallback>();
let sharedObserver: ResizeObserver | null = null;
let observedCount = 0;

function getObserver(): ResizeObserver | null {
  if (typeof ResizeObserver === 'undefined') return null;
  if (!sharedObserver) {
    sharedObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cb = callbacks.get(entry.target);
        if (cb) cb();
      }
    });
  }
  return sharedObserver;
}

export function observeElementResize(el: Element, callback: ResizeCallback): () => void {
  const observer = getObserver();
  if (!observer) {
    return () => {};
  }
  const alreadyTracked = callbacks.has(el);
  callbacks.set(el, callback);
  if (!alreadyTracked) {
    observer.observe(el);
    observedCount += 1;
  }
  return () => {
    if (!callbacks.has(el)) return;
    callbacks.delete(el);
    observer.unobserve(el);
    observedCount = Math.max(0, observedCount - 1);
    if (observedCount === 0 && sharedObserver) {
      sharedObserver.disconnect();
      sharedObserver = null;
    }
  };
}
