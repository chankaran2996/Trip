// ─── JSONBin.io Cloud Storage ────────────────────────────────────────────────
// Data is stored as a JSON file on JSONBin.io — works across all devices.
// Setup (free, 2 min):
//   1. Go to https://jsonbin.io and sign up
//   2. Click "New Bin", paste: {"trips":[]}  → Save
//   3. Copy the Bin ID from the URL (e.g. 64abc123...)
//   4. Go to API Keys → Create key → copy it
//   5. Create a .env file in project root:
//        VITE_JSONBIN_BIN_ID=your_bin_id_here
//        VITE_JSONBIN_API_KEY=your_api_key_here

const BIN_ID  = import.meta.env.VITE_JSONBIN_BIN_ID;
const API_KEY = import.meta.env.VITE_JSONBIN_API_KEY;
const BASE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

const LOCAL_KEY = 'luggage_packer_cache';

// ── helpers ──────────────────────────────────────────────────────────────────

const isConfigured = () => Boolean(BIN_ID && API_KEY);

const headers = () => ({
  'Content-Type': 'application/json',
  'X-Master-Key': API_KEY,
  'X-Bin-Versioning': 'false',   // always overwrite latest version
});

// ── local cache (instant UI while cloud syncs) ───────────────────────────────

export const loadCache = () => {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

const writeCache = (data) => {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch {}
};

// ── public API ───────────────────────────────────────────────────────────────

export const defaultData = () => ({ trips: [] });

/** Fetch latest data from JSONBin. Falls back to local cache on error. */
export const fetchData = async () => {
  if (!isConfigured()) {
    console.warn('[storage] JSONBin not configured — using local cache only.');
    return loadCache() || defaultData();
  }
  try {
    const res = await fetch(`${BASE_URL}/latest`, { headers: headers() });
    if (!res.ok) throw new Error(`JSONBin fetch failed: ${res.status}`);
    const json = await res.json();
    const data = json.record;
    writeCache(data);
    return data;
  } catch (err) {
    console.error('[storage] fetch error, using cache:', err);
    return loadCache() || defaultData();
  }
};

/** Push full state to JSONBin and update local cache. */
export const saveData = async (data) => {
  writeCache(data);                         // instant local write
  if (!isConfigured()) return;
  try {
    const res = await fetch(BASE_URL, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`JSONBin save failed: ${res.status}`);
  } catch (err) {
    console.error('[storage] save error:', err);
  }
};
