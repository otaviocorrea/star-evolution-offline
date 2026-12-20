import test from "node:test";
import assert from "node:assert/strict";
import { newer, checkUpdate } from "../src/update";

const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
};
const reply = (body: unknown, ok = true) =>
  (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

test("compara versões numericamente", () => {
  assert.equal(newer("v0.4.1", "0.4.0"), true);
  assert.equal(newer("0.10.0", "0.9.9"), true);
  assert.equal(newer("v0.4.0", "0.4.0"), false);
  assert.equal(newer("0.3.9", "0.4.0"), false);
  assert.equal(newer("1.0", "0.9.9"), true);
});

test("avisa só quando há release mais novo", async () => {
  const tag = { tag_name: "v0.5.0", html_url: "https://x/r" };
  assert.deepEqual(await checkUpdate("0.4.0", reply(tag)), {
    version: "0.5.0",
    url: "https://x/r",
  });
  assert.equal(await checkUpdate("0.5.0", reply(tag)), null);
  assert.equal(await checkUpdate("0.4.0", reply({ ...tag, draft: true })), null);
  assert.equal(await checkUpdate("0.4.0", reply({}, false)), null);
});

test("falha de rede não incomoda o jogador", async () => {
  const off = (async () => {
    throw new TypeError("offline");
  }) as unknown as typeof fetch;
  assert.equal(await checkUpdate("0.4.0", off), null);
});
