// Safe wrapper around localStorage / sessionStorage.
// Browsers can refuse storage (private mode, blocked cookies, full disk),
// so every call is wrapped and the page keeps working without it.

export function createStore(getBackend) {
  function backend() {
    try {
      return getBackend();
    } catch {
      return null;
    }
  }

  return {
    read(key) {
      try {
        const text = backend()?.getItem(key);
        return text === null || text === undefined ? null : JSON.parse(text);
      } catch {
        return null;
      }
    },
    write(key, value) {
      try {
        backend()?.setItem(key, JSON.stringify(value));
      } catch {
        // storage is full or blocked: ignore
      }
    },
    remove(key) {
      try {
        backend()?.removeItem(key);
      } catch {
        // ignore
      }
    },
  };
}

export const persistentStore = createStore(() => window.localStorage);
export const sessionStore = createStore(() => window.sessionStorage);
