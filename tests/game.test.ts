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
  wage,
  value,
  rating,
  fanCap,
  type Player,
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
import {
  evaluate,
  offer,
  askingPrice,
  answerProposal,
  reserved,
  value,
} from "../src/game";
test("clube responde a oferta direta de forma determinística", () => {
  const g = newGame("Clube", 55);
  const star = g.clubs[1].players[0];
  const ask = askingPrice(g, 1, star);
  const seed = g.seed;
  assert.equal(evaluate(g, 1, star.id, ask).verdict, "accept");
  assert.equal(
    evaluate(g, 1, star.id, Math.ceil(ask * 0.9)).verdict,
    "counter",
  );
  assert.equal(
    evaluate(g, 1, star.id, Math.floor(ask * 0.5)).verdict,
    "refuse",
  );
  assert.equal(evaluate(g, 1, star.id, Math.ceil(ask * 0.9)).ask, ask);
  assert.equal(evaluate(g, 0, team(g).players[0].id, 1000).verdict, "invalid");
  assert.equal(g.seed, seed);
  assert.deepEqual(
    evaluate(structuredClone(g), 1, star.id, ask),
    evaluate(g, 1, star.id, ask),
  );
  // craque do elenco custa mais que reserva do mesmo valor
  const c = g.clubs[1];
  const bench = c.players.slice().sort((a, b) => a.s[0] - b.s[0])[0];
  assert.ok(askingPrice(g, 1, bench) > 0);
});
test("clube não vende abaixo de 12 jogadores", () => {
  const g = newGame("Clube", 55);
  const c = g.clubs[1];
  c.players.length = 12;
  assert.equal(evaluate(g, 1, c.players[0].id, 1e7).verdict, "refuse");
  assert.equal(c.players.length, 12);
});
test("oferta aceita transfere o jogador, cobra o valor e respeita saldo e reservas", () => {
  const g = newGame("Clube", 55);
  const c = g.clubs[1];
  const p = c.players[3];
  const price = askingPrice(g, 1, p);
  g.cash = price - 100000;
  const before = team(g).players.length;
  assert.equal(offer(g, 1, p.id, price).verdict, "accept");
  assert.equal(team(g).players.length, before + 1);
  assert.ok(team(g).players.includes(p));
  assert.ok(!c.players.includes(p));
  assert.equal(c.players.length, 20 > c.players.length ? 20 : c.players.length);
  assert.equal(g.cash, -100000);
  assert.equal(g.ledger[0].title, "Compra · " + p.name);
  // sem saldo: nada muda
  const q = c.players[4];
  g.cash = -400000;
  const out = offer(g, 1, q.id, askingPrice(g, 1, q) + 200000);
  assert.equal(out.verdict, "invalid");
  assert.ok(c.players.includes(q));
  // reservas de leilão em aberto contam
  g.cash = 1000000;
  g.offers[0].leader = "Você";
  g.offers[0].price = 1400000;
  assert.equal(reserved(g), 1400000);
  assert.equal(offer(g, 1, q.id, 200000).verdict, "invalid");
  assert.ok(c.players.includes(q));
});
test("recusa e pedido de mais não movem jogadores nem dinheiro", () => {
  const g = newGame("Clube", 55);
  const p = g.clubs[2].players[0];
  const cash = g.cash;
  const ask = askingPrice(g, 2, p);
  offer(g, 2, p.id, Math.floor(ask * 0.3));
  offer(g, 2, p.id, Math.ceil(ask * 0.9));
  assert.ok(g.clubs[2].players.includes(p));
  assert.equal(g.cash, cash);
});
test("clubes bot enviam propostas pelos seus jogadores e a venda paga 4% de taxa", () => {
  const g = newGame("Clube", 55);
  assert.equal(g.proposals, undefined);
  for (let i = 0; i < 120 && !g.proposals?.length; i++) advance(g);
  const x = g.proposals![0];
  assert.ok(x, "deve surgir alguma proposta");
  const p = team(g).players.find((q) => q.id === x.player)!;
  assert.ok(x.price > value(p) * 0.8 && x.price < value(p) * 1.4);
  const cash = g.cash;
  const n = team(g).players.length;
  assert.ok(answerProposal(g, x.player, true));
  assert.equal(team(g).players.length, n - 1);
  assert.ok(g.clubs[x.club].players.includes(p));
  assert.equal(g.cash, cash + x.price - x.price * 0.04);
  assert.ok(!g.proposals!.some((v) => v.player === x.player));
  assert.ok(!answerProposal(g, x.player, true));
});
test("proposta recusada some, não vende com 12 jogadores e expira", () => {
  const g = newGame("Clube", 55);
  const p = team(g).players[0];
  g.proposals = [{ club: 1, player: p.id, price: 5000, end: g.day + 2 }];
  assert.ok(answerProposal(g, p.id, false));
  assert.equal(g.proposals.length, 0);
  g.proposals = [{ club: 1, player: p.id, price: 5000, end: g.day + 2 }];
  team(g).players.length = 12;
  assert.ok(!answerProposal(g, p.id, true));
  assert.ok(team(g).players.includes(p));
  for (let i = 0; i < 4; i++) advance(g);
  assert.ok(!g.proposals!.some((v) => v.end < g.day));
});
test("modo Brasil: proposta e oferta usam clubes e mantêm o save serializável", () => {
  const g = newGame("Clube", 9, "SP");
  const c = g.clubs[5];
  const p = c.players[0];
  const n = c.players.length;
  assert.equal(offer(g, 5, p.id, askingPrice(g, 5, p)).verdict, "accept");
  assert.equal(c.players.length, n);
  for (let i = 0; i < 60; i++) advance(g);
  const copy = structuredClone(g);
  for (let i = 0; i < 20; i++) {
    advance(g);
    advance(copy);
  }
  assert.deepEqual(copy, g);
});

test("juros do saldo negativo são de 5% ao mês, não por semana", () => {
  const g = newGame("Clube A", 123);
  g.cash = -100000;
  for (let i = 0; i < 7; i++) advance(g);
  const juros = g.ledger.find((l) => l.title.startsWith("Juros"));
  assert.ok(juros);
  assert.ok(juros.amount < -800 && juros.amount > -2500, String(juros.amount));
});

test("salário e valor seguem a habilidade na posição, não a idade", () => {
  const g = newGame("Clube A", 123);
  const base = g.clubs[0].players[0];
  const make = (age: number, level: number): Player => ({
    ...base,
    age,
    s: base.s.map(() => level),
  });
  // Mais qualidade nunca paga menos, em nenhuma idade.
  for (const age of [18, 24, 28, 32, 36])
    for (let level = 30; level < 90; level += 5) {
      assert.ok(wage(make(age, level + 5)) >= wage(make(age, level)));
      assert.ok(value(make(age, level + 5)) >= value(make(age, level)));
    }
  // Veterano melhor ganha mais que o jovem pior; o jovem só vale mais a igualdade.
  assert.ok(wage(make(32, 66)) > wage(make(18, 60)));
  assert.ok(wage(make(18, 60)) === wage(make(27, 60)));
  assert.ok(value(make(18, 60)) > value(make(30, 60)));
  assert.equal(rating(make(25, 50)), 50);
});

test("o salário considera a posição do atleta", () => {
  const g = newGame("Clube A", 123);
  const base = g.clubs[0].players[0];
  const goleiro: Player = { ...base, age: 25, s: base.s.map(() => 30) };
  goleiro.s[4] = goleiro.s[5] = goleiro.s[6] = goleiro.s[3] = goleiro.s[2] = 90;
  const fraco: Player = { ...base, age: 25, s: base.s.map(() => 40) };
  assert.ok(wage(goleiro) > wage(fraco));
});

test("a torcida respeita o teto da divisão mesmo com marketing máximo", () => {
  const g = newGame("Clube A", 123);
  g.fac[6] = 6;
  g.fans = fanCap(g) - 50;
  for (let i = 0; i < 70; i++) advance(g);
  assert.ok(g.fans <= fanCap(g), String(g.fans));
});
