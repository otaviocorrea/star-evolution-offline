import { test } from "node:test";
import assert from "node:assert/strict";
import {
  newGame,
  advance,
  standings,
  formation,
  minimum,
  build,
  scout,
  bid,
  sell,
  team,
  friendly,
  roles,
  forms,
  upcoming,
  powers,
} from "../src/game";
test("temporadas, copa e resultados coerentes", () => {
  for (let seed = 0; seed < 8; seed++) {
    const g = newGame("Estrela", seed);
    for (let day = 1; day < 98; day++) advance(g);
    assert.equal(g.results.length, 63);
    assert.equal(g.cup.length, 1);
    assert.equal(standings(g).length, 8);
    for (const c of g.clubs) assert.equal(c.w + c.d + c.l, 14);
    for (const r of g.results)
      for (let i = 0; i < 2; i++)
        assert.equal(
          r.score[i],
          r.events.filter((e) => e.goal && e.side === i).length,
        );
    advance(g);
    assert.equal(g.season, 2);
    assert.equal(g.fixtures.length, 60);
  }
});
test("continuação exata após salvar", () => {
  const g = newGame("Clube", 131);
  for (let i = 0; i < 10; i++) advance(g);
  const copy = JSON.parse(JSON.stringify(g));
  for (let i = 0; i < 20; i++) {
    advance(g);
    advance(copy);
  }
  assert.deepEqual(copy, g);
});
test("janela de amistoso, formação e setores", () => {
  const g = newGame();
  assert.ok(friendly(g));
  assert.ok(!friendly(g));
  assert.equal(upcoming(g)[0].day, 3);
  for (const f of forms) {
    g.form = f;
    assert.equal(roles(f).length, 11);
    assert.equal(new Set(formation(g)).size, 11);
    assert.equal(powers(formation(g), f, 1, g.captain).length, 7);
  }
});
test("alojamento bloqueia busca até conclusão e respeita uma por semana", () => {
  const g = newGame();
  assert.ok(!scout(g, 0));
  assert.ok(build(g, 1));
  assert.ok(!build(g, 2));
  for (let i = 0; i < 7; i++) advance(g);
  assert.ok(scout(g, 0));
  assert.ok(!scout(g, 0));
});
test("lance mínimo, reserva, taxa e retorno sem proposta", () => {
  const g = newGame("Clube", 21);
  const o = g.offers[0];
  o.price = 10000;
  o.leader = "Outro";
  assert.equal(minimum(o), 10200);
  assert.ok(bid(g, o));
  assert.ok(!bid(g, o));
  const p = team(g).players[2];
  const cash = g.cash;
  assert.ok(sell(g, p, 1000000));
  assert.equal(g.cash, cash - 40000);
  for (let i = 0; i < 4; i++) advance(g);
  assert.ok(team(g).players.includes(p));
});
import { remodel, capacity, stadiumSectors } from "../src/game";
test("obra em um setor só altera a lotação depois de sete dias", () => {
  const g = newGame(),
    plan = { count: 1000, material: 1, seat: 2, slope: 30 };
  assert.equal(remodel(g, 1, plan), true);
  assert.equal(remodel(g, 3, plan), false);
  assert.equal(capacity(g), 2000);
  for (let d = 0; d < 7; d++) advance(g);
  assert.equal(capacity(g), 2500);
  assert.deepEqual(stadiumSectors(g)[1], plan);
});
import { preset, shape, spot } from "../src/positions";
test("as sete formações rápidas usam posições válidas no campo original", () => {
  for (const f of forms) {
    const ids = preset(f);
    assert.equal(shape(ids), f);
    assert.deepEqual(
      ids.map((id) => spot(id).role),
      roles(f),
    );
    assert.equal(new Set(ids).size, 11);
  }
});
test("escalação específica entra em campo e preserva os titulares padrão", () => {
  const g = newGame("Teste", 775);
  const next = upcoming(g)[0];
  const selected = g.selected.slice();
  const sub = team(g).players.find((p) => !selected.includes(p.id))!;
  selected[0] = sub.id;
  next.plan = { form: g.form, selected, captain: 0, pen: 0, free: 0, style: 1 };
  while (g.day < next.day) advance(g);
  assert.equal(sub.games, 1);
  assert.notEqual(g.selected[0], sub.id);
});

test("relatório guarda os atletas substituídos, gols e cobranças de uma temporada", () => {
  const g = newGame("Estrela", 17);
  for (let i = 1; i < 98; i++) advance(g);
  let subs = 0;
  for (const m of g.results) {
    for (const e of m.events) {
      if (e.goal) assert.ok(m.ratings[e.side].some((p) => p.id === e.player));
      if (e.sub) {
        subs++;
        const rows = m.ratings[e.side];
        assert.equal(rows.find((r) => r.id === e.player)?.exit, e.minute);
        assert.equal(rows.find((r) => r.id === e.sub)?.entry, e.minute);
      }
    }
    if (m.pens)
      assert.deepEqual(
        m.pens,
        [0, 1].map(
          (i) => m.shootout!.filter((k) => k.side === i && k.scored).length,
        ),
      );
  }
  assert.ok(subs > 0);
});
