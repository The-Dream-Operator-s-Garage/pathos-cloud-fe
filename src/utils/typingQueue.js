// The typing recorder's unsent queue, in IndexedDB
// (docs/concepts/typing.md § 9.6).
//
//   blocks   one entry per closed block that the door has not accepted yet:
//            { key: '<stream>:<seq>', entity, stream, seq, order, at, body }
//            `body` is the request body of § 8.1 and `entity` its own
//            `entity`, so every entry says who typed it.
//   streams  one row per stream this device has posted on:
//            { id, entity, seq (the next one), order, at, attach? }
//            what lets a draft kept on the device continue its stream after
//            a reload (§ 9.3), and where a save that did not wait for its
//            blocks leaves the ref to attach them to (§ 9.3, last paragraph).
//
// Every call resolves; none throws. A browser that refuses IndexedDB (some
// private modes) gets a queue that lives as long as the page, and the
// recorder works the same apart from surviving a reload.

const DB_NAME = 'pathos-typing'
const DB_VERSION = 1

let dbPromise = null

const open = () => {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null)
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains('blocks')) db.createObjectStore('blocks', { keyPath: 'key' })
        if (!db.objectStoreNames.contains('streams')) db.createObjectStore('streams', { keyPath: 'id' })
      }
      req.onsuccess = () => {
        const db = req.result
        // another tab upgrading or deleting the database must not be held up
        db.onversionchange = () => { db.close(); dbPromise = null }
        resolve(db)
      }
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch (_) {
      resolve(null)
    }
  })
  return dbPromise
}

const run = async (stores, mode, work, fallback) => {
  const db = await open()
  if (!db) return fallback
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(stores, mode)
      let out = fallback
      const set = (v) => { out = v }
      work(tx, set)
      tx.oncomplete = () => resolve(out)
      tx.onerror = () => resolve(fallback)
      tx.onabort = () => resolve(fallback)
    } catch (_) {
      resolve(fallback)
    }
  })
}

const all = (store) => run([store], 'readonly', (tx, set) => {
  const req = tx.objectStore(store).getAll()
  req.onsuccess = () => set(req.result || [])
}, [])

export const typingQueue = {
  blockKey: (stream, seq) => `${stream}:${seq}`,

  allBlocks: () => all('blocks'),
  putBlock: (entry) => run(['blocks'], 'readwrite', (tx) => { tx.objectStore('blocks').put(entry) }, false),
  deleteBlocks: (keys) => run(['blocks'], 'readwrite', (tx) => {
    const store = tx.objectStore('blocks')
    for (const k of keys) store.delete(k)
  }, false),

  allStreams: () => all('streams'),
  putStream: (row) => run(['streams'], 'readwrite', (tx) => { tx.objectStore('streams').put(row) }, false),
  deleteStreams: (ids) => run(['streams'], 'readwrite', (tx) => {
    const store = tx.objectStore('streams')
    for (const id of ids) store.delete(id)
  }, false),

  // A logout: every entity's entries, and every stream row with them.
  clear: () => run(['blocks', 'streams'], 'readwrite', (tx) => {
    tx.objectStore('blocks').clear()
    tx.objectStore('streams').clear()
  }, false)
}
