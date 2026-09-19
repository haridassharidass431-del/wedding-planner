/**
 * Storage Service
 * 
 * Provides reactive persistence on top of window.localStorage.
 * Triggers custom storage events so multi-component state stays synchronized
 * in real-time without external state-management bloat.
 */

const EVENT_PREFIX = 'haventra_storage_';

export function getStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Error reading localStorage key "${key}":`, err);
    return defaultValue;
  }
}

export function setStorageItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    // Dispatch local custom event for same-tab reactivity
    window.dispatchEvent(new CustomEvent(`${EVENT_PREFIX}${key}`, { detail: value }));
  } catch (err) {
    console.warn(`Error writing localStorage key "${key}":`, err);
  }
}

export function subscribeStorage<T>(key: string, callback: (newValue: T) => void): () => void {
  const eventName = `${EVENT_PREFIX}${key}`;
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<T>;
    callback(customEvent.detail);
  };

  window.addEventListener(eventName, handler);
  return () => {
    window.removeEventListener(eventName, handler);
  };
}
