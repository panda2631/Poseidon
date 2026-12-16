export function getHistory(key) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function setHistory(key, params, field = 'params') {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify({ [field]: params }));
  } catch (e) {
    // ignore storage errors
  }
}
