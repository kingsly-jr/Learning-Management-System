export const API_BASE = 'http://localhost:8080/api'; // 'https://learning-management-system-t7bn.onrender.com/api';

// ── In-Memory GET Cache ──────────────────────────────────────────────────────
// Serves repeat GET calls instantly (< 5ms) from RAM.
// TTL: 20 seconds — short enough to stay fresh, long enough to make tab
// switches feel instant.
const _cache = new Map(); // path -> { data, expiresAt }
const CACHE_TTL_MS = 20_000;

function _cacheGet(path) {
  const entry = _cache.get(path);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) { _cache.delete(path); return null; }
  return entry.data;
}

function _cacheSet(path, data) {
  _cache.set(path, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// Invalidate all cache entries whose path starts with a given prefix.
// Called automatically after POST / PUT / PATCH / DELETE.
function _cacheBust(path) {
  // Strip query strings and extract the base resource path (e.g. /courses, /student/courses)
  const base = path.split('?')[0];
  for (const key of _cache.keys()) {
    if (key.startsWith(base) || base.startsWith(key.split('?')[0])) {
      _cache.delete(key);
    }
  }
}
// ─────────────────────────────────────────────────────────────────────────────

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('lms_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const method = (options.method || 'GET').toUpperCase();
  const isGet = method === 'GET';

  // Serve from cache if available (GET only)
  if (isGet) {
    const cached = _cacheGet(path);
    if (cached !== null) return cached;
  }

  const res = await fetch(API_BASE + path, { ...options, headers });

  if (res.status === 401) {
    if (!path.includes('/auth/login')) {
      localStorage.removeItem('lms_token');
      localStorage.removeItem('lms_user');
      window.location.reload();
      return;
    }
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const e = await res.json(); msg = e.message || msg; } catch (_) {}
    throw new Error(msg);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  // Store in cache for GET; invalidate related entries for mutations
  if (isGet) {
    _cacheSet(path, data);
  } else {
    _cacheBust(path);
  }

  return data;
}

export function esc(str) {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
