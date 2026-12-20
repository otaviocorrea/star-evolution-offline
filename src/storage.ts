import { invoke, isTauri } from "@tauri-apps/api/core";
import type { Game } from "./game";
let queue = Promise.resolve();

// As carreiras brasileiras ultrapassam a cota do localStorage.
// Só confirme a gravação quando a transação terminar.
function browserSlot(slot: string, data?: string): Promise<string | undefined> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("star-evolution", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("careers");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(
        "careers",
        data === undefined ? "readonly" : "readwrite",
      );
      const store = tx.objectStore("careers");
      const request =
        data === undefined ? store.get(slot) : store.put(data, slot);
      tx.oncomplete = () => {
        db.close();
        resolve(data === undefined ? request.result : undefined);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export function save(game: Game, slot = "auto") {
  const data = JSON.stringify(game);
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (isTauri()) await invoke("save", { slot, data });
      else if (typeof indexedDB !== "undefined") await browserSlot(slot, data);
      else localStorage.setItem("se1:" + slot, data);
    });
  return queue;
}
export async function load(slot = "auto") {
  await queue.catch(() => {});
  const data = isTauri()
    ? await invoke<string | null>("load", { slot })
    : ((typeof indexedDB === "undefined"
        ? undefined
        : await browserSlot(slot)) ?? localStorage.getItem("se1:" + slot));
  if (!data) return null;
  const g = JSON.parse(data);
  if (g.version !== 1 || !g.clubs?.length || !g.fixtures)
    throw Error("Arquivo incompatível");
  return g as Game;
}
