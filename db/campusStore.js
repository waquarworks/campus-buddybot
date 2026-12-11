/**
 * BuddyBot Campus Database Layer
 * - Primary browser persistence: IndexedDB (`BuddyBotCampusDB`)
 * - Fallback: localStorage
 * - Optional local Node sync: `/api/db` when served via `npm start`
 */

const DB_NAME = 'BuddyBotCampusDB';
const DB_VERSION = 1;
const STORE_NAME = 'campus_records';
const RECORD_KEY = 'student_workspace_v1';
const FALLBACK_KEY = 'buddybot_campus_db_fallback_v1';

export const DEFAULT_USER_DATA = {
  profile: {
    name: '',
    college: '',
    faculty: '',
    scheme: 'NEP 2020',
    semester: '',
    avatarTone: '#2D6A4F'
  },
  timetable: {},
  exams: [],
  events: [],
  breakCount: 0,
  chatHistory: [],
  updatedAt: null
};

function mergeDefaults(raw) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  return {
    ...DEFAULT_USER_DATA,
    ...safe,
    profile: {
      ...DEFAULT_USER_DATA.profile,
      ...(safe.profile || {})
    },
    timetable: safe.timetable && typeof safe.timetable === 'object' ? safe.timetable : {},
    exams: Array.isArray(safe.exams) ? safe.exams : [],
    events: Array.isArray(safe.events) ? safe.events : [],
    chatHistory: Array.isArray(safe.chatHistory) ? safe.chatHistory : []
  };
}

function openIndexedDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('IndexedDB open failed'));
  });
}

async function readFromIndexedDb() {
  const db = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(RECORD_KEY);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function writeToIndexedDb(payload) {
  const db = await openIndexedDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(payload, RECORD_KEY);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

async function tryReadServerDb() {
  try {
    const res = await fetch('./api/db', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function tryWriteServerDb(payload) {
  try {
    await fetch('./api/db', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    // Ignore when running on static hosting (e.g. GitHub Pages)
  }
}

export async function loadCampusData() {
  const serverData = await tryReadServerDb();

  let localData = null;
  try {
    localData = await readFromIndexedDb();
  } catch {
    // Fall back to localStorage below
  }

  if (!localData && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      if (raw) localData = JSON.parse(raw);
    } catch {
      localData = null;
    }
  }

  // Prefer whichever record is newer
  if (serverData && localData) {
    const serverTime = Date.parse(serverData.updatedAt || 0) || 0;
    const localTime = Date.parse(localData.updatedAt || 0) || 0;
    return mergeDefaults(serverTime >= localTime ? serverData : localData);
  }

  return mergeDefaults(serverData || localData);
}

export async function saveCampusData(nextData) {
  const payload = mergeDefaults({
    ...nextData,
    updatedAt: new Date().toISOString()
  });

  try {
    await writeToIndexedDb(payload);
  } catch {
    // Fallback below
  }

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }

  await tryWriteServerDb(payload);
  return payload;
}

export async function clearCampusData() {
  const empty = mergeDefaults(DEFAULT_USER_DATA);
  return saveCampusData(empty);
}
