// Lightweight API base detector and fetch helper
// Tries sessionStorage cache, then ngrok local API, falls back to localhost:5000
async function detectApiBase() {
  try {
    const cached = sessionStorage.getItem('api_base_url_v1');
    if (cached) return cached;
  } catch {}

  // If an injected API base exists (set in public/index.html) prefer it for remote devices
  try {
    if (typeof window !== 'undefined') {
      const injected = (window.__API_BASE__ || '').trim();
      if (injected) {
        try { sessionStorage.setItem('api_base_url_v1', injected.replace(/\/$/, '')); } catch (e) {}
        return injected.replace(/\/$/, '');
      }
    }
  } catch (e) {}

  // Try to fetch /api_base.txt on the same origin (fast, short timeout) — helpful for deployed builds
  try {
    const controller2 = new AbortController();
    const to2 = setTimeout(() => controller2.abort(), 1200);
    const r = await fetch('/api_base.txt', { signal: controller2.signal });
    clearTimeout(to2);
    if (r && r.ok) {
      const txt = (await r.text() || '').trim();
      if (txt && /^https?:\/\//i.test(txt)) {
        try { sessionStorage.setItem('api_base_url_v1', txt.replace(/\/$/, '')); } catch (e) {}
        return txt.replace(/\/$/, '');
      }
    }
  } catch (e) {}

  // Try ngrok local API quickly (only if running locally)
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    const resp = await fetch('http://127.0.0.1:4040/api/tunnels', { signal: controller.signal });
    clearTimeout(timeout);
    if (resp.ok) {
      const data = await resp.json();
      if (data && Array.isArray(data.tunnels) && data.tunnels.length > 0) {
        let pick = null;
        for (const t of data.tunnels) {
          if (!t.public_url) continue;
          if (String((t.config && t.config.addr) || '').includes('5000') || (t.forwards_to && String(t.forwards_to).includes('5000'))) {
            pick = t.public_url; break;
          }
          if (!pick && t.public_url.startsWith('https://')) pick = t.public_url;
        }
        if (!pick && data.tunnels[0].public_url) pick = data.tunnels[0].public_url;
        if (pick) {
          const base = pick.replace(/\/$/, '');
          try { sessionStorage.setItem('api_base_url_v1', base); } catch {}
          return base;
        }
      }
    }
  } catch (e) {
    // ignore
  }

  // If running as a deployed frontend (other device), allow using an injected
  // API base. This supports two options for remote devices:
  // 1) `window.__API_BASE__` can be set by editing `public/index.html`.
  // 2) A simple file `/api_base.txt` served from the frontend root containing
  //    the public ngrok URL (e.g. https://abcd-1234.ngrok-free.dev).
  try {
    if (typeof window !== 'undefined') {
      const injected = (window.__API_BASE__ || '').trim();
      if (injected) {
        try { sessionStorage.setItem('api_base_url_v1', injected); } catch (e) {}
        return injected.replace(/\/$/, '');
      }
    }
  } catch (e) {}

  // Try to fetch /api_base.txt on the same origin (fast, short timeout)
  try {
    const controller2 = new AbortController();
    const to2 = setTimeout(() => controller2.abort(), 1200);
    const r = await fetch('/api_base.txt', { signal: controller2.signal });
    clearTimeout(to2);
    if (r && r.ok) {
      const txt = (await r.text() || '').trim();
      if (txt && /^https?:\/\//i.test(txt)) {
        try { sessionStorage.setItem('api_base_url_v1', txt); } catch (e) {}
        return txt.replace(/\/$/, '');
      }
    }
  } catch (e) {
    // ignore
  }

  return 'http://127.0.0.1:5000';
}

let cachedBase = null;
export async function resolveApiBase() {
  if (cachedBase) return cachedBase;
  const b = await detectApiBase();
  cachedBase = b;
  return b;
}

export function getApiBaseSync() {
  try {
    // prefer explicit injected base if present
    if (typeof window !== 'undefined') {
      const injected = (window.__API_BASE__ || '').trim();
      if (injected) { cachedBase = injected.replace(/\/$/, ''); return cachedBase; }
    }

    if (cachedBase) return cachedBase;
    const s = sessionStorage.getItem('api_base_url_v1');
    if (s) { cachedBase = s; return s; }
  } catch {}
  return 'http://127.0.0.1:5000';
}

export async function apiFetch(path, opts) {
  const base = await resolveApiBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  try {
    return await fetch(base + p, opts);
  } catch (err) {
    // Network-level failure (eg. ngrok went down). Try fallback to localhost once.
    try {
      const fallback = 'http://127.0.0.1:5000';
      if (base !== fallback) {
        try { sessionStorage.setItem('api_base_url_v1', fallback); } catch (e) {}
        cachedBase = fallback;
        return await fetch(fallback + p, opts);
      }
    } catch (e) {
      // ignore fallback failure
    }
    throw err;
  }
}

const apiBaseHelpers = { resolveApiBase, getApiBaseSync, apiFetch };
export default apiBaseHelpers;

// --- Background ngrok probe ---
// Periodically check ngrok local API (127.0.0.1:4040) and switch cached base
// back to the ngrok public URL when it becomes available. It will NOT override
// an explicit user override stored in sessionStorage under 'api_base_url_v1'.
const NGROK_PROBE_INTERVAL_MS = 10_000; // 10 seconds
const LOCAL_FALLBACK = 'http://127.0.0.1:5000';

async function probeForNgrok() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    const resp = await fetch('http://127.0.0.1:4040/api/tunnels', { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data || !Array.isArray(data.tunnels) || data.tunnels.length === 0) return null;
    let pick = null;
    for (const t of data.tunnels) {
      if (!t.public_url) continue;
      if (String((t.config && t.config.addr) || '').includes('5000') || (t.forwards_to && String(t.forwards_to).includes('5000'))) {
        pick = t.public_url; break;
      }
      if (!pick && t.public_url.startsWith('https://')) pick = t.public_url;
    }
    if (!pick && data.tunnels[0] && data.tunnels[0].public_url) pick = data.tunnels[0].public_url;
    if (!pick) return null;
    return pick.replace(/\/$/, '');
  } catch (e) {
    return null;
  }
}

async function startNgrokProbe() {
  // run once immediately
  try {
    const pick = await probeForNgrok();
    if (pick) {
      try {
        // Always prefer an active ngrok public URL when found (unless an explicit injected base exists)
        const injected = (typeof window !== 'undefined' && window.__API_BASE__) ? (window.__API_BASE__||'').trim() : null;
        if (!injected) {
          cachedBase = pick;
          try { sessionStorage.setItem('api_base_url_v1', pick); } catch (e) {}
        }
      } catch (e) {
        cachedBase = pick;
      }
    }
  } catch (e) {}

  // schedule periodic checks
  try {
    setInterval(async () => {
      try {
        const pick = await probeForNgrok();
        if (!pick) return;
        const injected = (typeof window !== 'undefined' && window.__API_BASE__) ? (window.__API_BASE__||'').trim() : null;
        // If there's no injected (explicit) base, always set the ngrok pick so clients use ngrok when available
        if (!injected) {
          if (pick !== cachedBase) {
            cachedBase = pick;
            try { sessionStorage.setItem('api_base_url_v1', pick); } catch (e) {}
          }
        }
      } catch (e) {
        // ignore per-interval errors
      }
    }, NGROK_PROBE_INTERVAL_MS);
  } catch (e) {
    // ignore
  }
}

// Start the probe in browsers (no-op on server-side rendering)
try {
  if (typeof window !== 'undefined' && typeof fetch === 'function') startNgrokProbe();
} catch (e) {}
