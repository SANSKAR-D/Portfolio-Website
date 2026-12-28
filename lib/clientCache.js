const inflight = new Map();
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export async function cachedFetchJson(url, { ttlMs = DEFAULT_TTL_MS, force = false } = {}) {
  const key = `portfolio_cache:${url}`;
  if (!force) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const { ts, data } = JSON.parse(raw);
        if (Date.now() - ts < ttlMs) return data;
      }
    } catch {
      // ignore storage errors
    }
  }

  if (!force && inflight.has(url)) return inflight.get(url);

  const req = fetch(url)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data) writeCachedJson(url, data);
      return data;
    })
    .catch(() => null)
    .finally(() => inflight.delete(url));

  inflight.set(url, req);
  return req;
}

export function writeCachedJson(url, data) {
  try {
    localStorage.setItem(`portfolio_cache:${url}`, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // ignore quota/storage errors
  }
}
