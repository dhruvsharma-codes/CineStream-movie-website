const cache = new Map();

export const getCached = (key) => {
  const item = cache.get(key);
  if (!item) return null;

  if (item.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }

  return item.value;
};

export const setCached = (key, value, ttlMs = 60_000) => {
  cache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
  return value;
};

export const clearCache = () => cache.clear();
