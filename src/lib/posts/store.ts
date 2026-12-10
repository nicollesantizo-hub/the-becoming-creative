// Posts and their photos live in this browser (IndexedDB), never on our servers.
// Photos can be large and are the photographer's own work, so nothing is uploaded.

import type { Palette } from "./color";
import type { Post, PostTemplate } from "./types";

export interface PhotoRecord {
  id: string;
  postId: string;
  name: string;
  blob: Blob;
  thumb: Blob;
  w: number;
  h: number;
  addedAt: number;
}

const DB_NAME = "tbc-post-maker";

let dbPromise: Promise<IDBDatabase> | null = null;

function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        d.createObjectStore("posts", { keyPath: "id" });
        const photos = d.createObjectStore("photos", { keyPath: "id" });
        photos.createIndex("postId", "postId");
        d.createObjectStore("meta");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error);
      };
    });
  }
  return dbPromise;
}

function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function store(name: "posts" | "photos" | "meta", mode: IDBTransactionMode) {
  return (await db()).transaction(name, mode).objectStore(name);
}

export async function listPosts(): Promise<Post[]> {
  const all = await done((await store("posts", "readonly")).getAll() as IDBRequest<Post[]>);
  return all.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function savePost(post: Post) {
  await done((await store("posts", "readwrite")).put(post));
}

export async function deletePost(id: string) {
  const d = await db();
  const tx = d.transaction(["posts", "photos"], "readwrite");
  tx.objectStore("posts").delete(id);
  const idx = tx.objectStore("photos").index("postId");
  const req = idx.openKeyCursor(IDBKeyRange.only(id));
  req.onsuccess = () => {
    const cur = req.result;
    if (cur) {
      tx.objectStore("photos").delete(cur.primaryKey);
      cur.continue();
    }
  };
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function photosFor(postId: string): Promise<PhotoRecord[]> {
  const s = await store("photos", "readonly");
  const all = await done(s.index("postId").getAll(IDBKeyRange.only(postId)) as IDBRequest<PhotoRecord[]>);
  return all.sort((a, b) => a.addedAt - b.addedAt);
}

export async function savePhoto(p: PhotoRecord) {
  await done((await store("photos", "readwrite")).put(p));
}

export async function deletePhoto(id: string) {
  await done((await store("photos", "readwrite")).delete(id));
}

export async function getSignature(): Promise<Blob | null> {
  return ((await done((await store("meta", "readonly")).get("signature"))) as Blob | undefined) ?? null;
}

export async function setSignature(blob: Blob | null) {
  const s = await store("meta", "readwrite");
  if (blob) await done(s.put(blob, "signature"));
  else await done(s.delete("signature"));
}

export async function getTemplates(): Promise<PostTemplate[]> {
  return ((await done((await store("meta", "readonly")).get("templates"))) as PostTemplate[] | undefined) ?? [];
}

export async function setTemplates(list: PostTemplate[]) {
  await done((await store("meta", "readwrite")).put(list, "templates"));
}

// Pro: palettes saved to reuse across posts.
export async function getPalettes(): Promise<Palette[]> {
  return ((await done((await store("meta", "readonly")).get("palettes"))) as Palette[] | undefined) ?? [];
}

export async function setPalettes(list: Palette[]) {
  await done((await store("meta", "readwrite")).put(list, "palettes"));
}

export async function getLogo(): Promise<Blob | null> {
  return ((await done((await store("meta", "readonly")).get("logo"))) as Blob | undefined) ?? null;
}

export async function setLogo(blob: Blob | null) {
  const s = await store("meta", "readwrite");
  if (blob) await done(s.put(blob, "logo"));
  else await done(s.delete("logo"));
}
