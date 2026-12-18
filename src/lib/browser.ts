export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** localStorage can be blocked or full; tools must keep working without it. */
export const store = {
  get<T>(key: string, fallback: T): T {
    try { const v = localStorage.getItem('miraka:' + key); return v === null ? fallback : (JSON.parse(v) as T); } catch { return fallback; }
  },
  set(key: string, value: unknown) {
    try { localStorage.setItem('miraka:' + key, JSON.stringify(value)); window.dispatchEvent(new CustomEvent('mk:store', { detail: key })); } catch { /* not critical */ }
  },
};

export const queryParam = (name: string) => new URLSearchParams(window.location.search).get(name);

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** Adds https:// when missing. Returns null if the text is not a web address. */
export function toWebUrl(input: string): URL | null {
  const s = input.trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^/]+:\d+/.test(s) ? s : 'https://' + s);
    return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u : null;
  } catch { return null; }
}
