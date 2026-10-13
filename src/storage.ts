import { invoke, isTauri } from "@tauri-apps/api/core";
import type { Game } from "./game";
let queue = Promise.resolve();
export function save(game: Game, slot = "auto") {
  const data = JSON.stringify(game);
  queue = queue
    .catch(() => {})
    .then(async () => {
      if (isTauri()) await invoke("save", { slot, data });
      else localStorage.setItem("se1:" + slot, data);
    });
  return queue;
}
export async function load(slot = "auto") {
  await queue.catch(() => {});
  const data = isTauri()
    ? await invoke<string | null>("load", { slot })
    : localStorage.getItem("se1:" + slot);
  if (!data) return null;
  const g = JSON.parse(data);
  if (g.version !== 1 || !g.clubs?.length || !g.fixtures)
    throw Error("Arquivo incompatível");
  return g as Game;
}
