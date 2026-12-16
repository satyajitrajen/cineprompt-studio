/** Saves the project in IndexedDB, which has room for many stills (localStorage stops at about 5 MB). */
const open = () => new Promise<IDBDatabase>((resolve, reject) => {
  const r = indexedDB.open('cineprompt', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('project');
  r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
});
export async function load(): Promise<unknown> {
  const db = await open();
  try { return await new Promise((resolve, reject) => { const r = db.transaction('project').objectStore('project').get('current'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); }); } finally { db.close(); }
}
export async function save(value: unknown): Promise<void> {
  const db = await open();
  try { await new Promise<void>((resolve, reject) => { const t = db.transaction('project', 'readwrite'); t.objectStore('project').put(value, 'current'); t.oncomplete = () => resolve(); t.onerror = t.onabort = () => reject(t.error); }); } finally { db.close(); }
}
