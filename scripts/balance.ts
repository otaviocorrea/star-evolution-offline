import assert from "node:assert/strict";
import {
  advance,
  best,
  formation,
  forms,
  mine,
  newGame,
  roles,
  team,
} from "../src/game";
import { preset, shape } from "../src/positions";

const trials = Number(process.argv[2] ?? 64);
assert.ok(Number.isSafeInteger(trials) && trials > 0 && trials <= 1000);
const rows = [];
for (const form of forms)
  for (const style of [0, 1, 2]) {
    let wins = 0,
      draws = 0,
      gf = 0,
      ga = 0,
      shots = 0,
      pos = 0,
      high = 0,
      zeros = 0,
      cup = 0,
      bench = 0,
      pts = 0;
    for (let seed = 1; seed <= trials; seed++) {
      const g = newGame("Clube de teste", seed);
      g.form = form;
      g.style = style;
      g.positions = preset(form);
      best(g);
      g.captain = g.selected[5];
      g.free = g.selected[8];
      g.pen = g.selected[10];
      assert.equal(shape(g.positions), g.form);
      for (let day = 1; day < 98; day++) {
        const m = advance(g);
        if (!m) continue;
        const i = m.a === 0 ? 0 : 1;
        assert.equal(mine(m), true);
        assert.equal(m.positionsAtStart![i].length, roles(form).length);
        assert.equal(
          new Set(m.ratings[i].map((p) => p.id)).size,
          m.ratings[i].length,
        );
        assert.ok(m.power.flat().every(Number.isFinite));
        assert.ok(m.ratings.flat().every((p) => p.n >= 0 && p.n <= 10));
        assert.equal(
          m.score[i],
          m.events.filter((e) => e.goal && e.side === i).length,
        );
        assert.deepEqual(
          m.score,
          m.events.reduce(
            (s, e) => {
              if (e.goal) s[e.side]++;
              return s;
            },
            [0, 0],
          ),
        );
        assert.ok(m.score.every((v, k) => v >= 0 && v <= m.shots[k]));
        if (m.cup) {
          cup++;
          assert.ok(m.winner >= 0);
          continue;
        }
        const a = m.score[i],
          b = m.score[1 - i];
        gf += a;
        ga += b;
        wins += Number(a > b);
        draws += Number(a === b);
        shots += m.shots[i];
        pos += i === 0 ? m.pos : 100 - m.pos;
        high += Number(a + b >= 7);
        zeros += Number(a + b === 0);
        bench += m.events.filter((e) => e.sub && e.side === i).length;
      }
      assert.equal(team(g).w + team(g).l + team(g).d, 14);
      pts += team(g).pts;
      assert.equal(new Set(formation(g)).size, 11);
    }
    const n = 14 * trials;
    assert.equal(wins * 3 + draws, pts);
    const avg = (v: number) => +(v / n).toFixed(3);
    rows.push({
      form,
      style,
      n,
      cup,
      ppg: avg(pts),
      gf: avg(gf),
      ga: avg(ga),
      shots: avg(shots),
      pos: avg(pos),
      zeros,
      high,
      bench,
    });
  }
console.log(JSON.stringify(rows, null, 2));
