import test from "node:test";
import assert from "node:assert/strict";
import { newGame, advance, standings, team, eligible } from "../src/game";
import { states, optimize, juniors } from "../src/brasil";

test("Brasil: dois anos sem sobreposição, vagas e títulos", () => {
  const g = newGame("Estrela Azul", 57, "PA");
  assert.equal(g.clubs.length, 1350);
  assert.equal(team(g).uf, "PA");
  assert.equal(new Set(g.clubs.map((c) => c.name)).size, 1350);
  for (const uf of Object.keys(states))
    assert.equal(g.clubs.filter((c) => c.uf === uf).length, 50);
  for (let year = 1; year <= 2; year++) {
    const from = standings(g, 1).slice();
    const fixtures = new Set<string>();
    let n = 0;
    for (let i = 1; i < 364; i++) {
      for (const f of g.fixtures)
        if (f.day === g.day + 1) {
          n++;
          for (const id of [f.a, f.b]) {
            const key = f.day + "-" + id;
            assert.ok(!fixtures.has(key), key);
            fixtures.add(key);
          }
          if (f.tournament?.startsWith("Estadual"))
            assert.equal(g.clubs[f.a].uf, g.clubs[f.b].uf);
        }
      advance(g);
    }
    assert.equal(n, 27 * 49 + 2 * 1349 + 4 * 380 + 127 * 90);
    for (const c of g.clubs)
      assert.equal(c.w + c.d + c.l, c.division === 4 ? 18 : 38);
    for (const cup of g.brazil!.cups) assert.equal(cup.ids.length, 1);
    assert.equal(g.fixtures.length, 0);
    const promoted = standings(g, 1).slice(0, 4);
    assert.ok(promoted.every((c) => from.includes(c)));
    advance(g);
    assert.ok(promoted.every((c) => c.division === 0));
    for (let i = 0; i < 4; i++) assert.equal(standings(g, i).length, 20);
    assert.equal(g.season, year + 1);
  }
});
test("Base separada e titulares aptos após transferência", () => {
  const g = newGame("Teste", 123, "DF");
  const o = g.offers[0],
    c = g.clubs[o.origin!];
  assert.ok(!c.players.includes(o.p));
  c.players[1].injury = 5;
  const { side } = optimize(c);
  assert.equal(new Set(side).size, 11);
  assert.ok(side.every(eligible));
  assert.ok(juniors(g, 0).players.every((p) => p.age <= 20));
  o.price = 99999999;
  o.leader = "Você";
  o.end = 2;
  advance(g);
  assert.ok(team(g).players.includes(o.p));
});

import { quality, roles, forms, lineup } from "../src/game";
test("Otimização coletiva supera ou iguala cada formação gulosa e qualquer troca de dois titulares", () => {
  const g = newGame("Clube", 104, "SC");
  for (const c of g.clubs.slice(1, 60)) {
    const { side, form } = optimize(c);
    const score = (players: typeof side, f: string) =>
      players.reduce((v, p, i) => v + quality(p, roles(f)[i]), 0);
    const best = score(side, form);
    for (const f of forms) assert.ok(best >= score(lineup(c, f), f));
    for (let i = 0; i < 11; i++)
      for (let j = i + 1; j < 11; j++) {
        const pair = side.slice();
        [pair[i], pair[j]] = [pair[j], pair[i]];
        assert.ok(best >= score(pair, form));
      }
  }
});
