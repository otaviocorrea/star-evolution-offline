import type { Game, Club, Fixture, Match, Player } from "./game";
import {
  rand,
  player,
  forms,
  quality,
  eligible,
  roles,
  standings,
  team,
  pay,
} from "./game";
export const states: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};
export const divisions = [
  "Série A",
  "Série B",
  "Série C",
  "Série D",
  "Liga de Acesso",
];
export type Cup = {
  name: string;
  ids: number[];
  round: number;
  day: number;
  gap: number;
};
export type Brazil = {
  cups: Cup[];
  scores: Pick<
    Match,
    "a" | "b" | "day" | "tournament" | "score" | "winner" | "pens" | "round"
  >[];
  start: number;
};
function shuffle(g: Game, list: number[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand(g) * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function populate(g: Game, uf: string) {
  if (!states[uf]) throw Error("Estado inválido");
  const home = team(g);
  g.clubs = [home];
  home.uf = uf;
  home.division = 3;
  home.level = 2;
  g.region = states[uf];
  const prefixes = [
    "União",
    "Atlético",
    "Real",
    "Esporte",
    "Nacional",
    "Grêmio",
    "Estrela",
    "Racing",
    "Sport",
    "Ferroviário",
  ];
  const places = ["do Vale", "Central", "da Serra", "do Norte", "da Vila"];
  for (const state of Object.keys(states)) {
    for (let j = 0; j < (state === uf ? 49 : 50); j++) {
      const name =
        prefixes[j % 10] + " " + places[Math.floor(j / 10)] + "-" + state;
      g.clubs.push({
        name,
        uf: state,
        division: 4,
        players: [],
        pts: 0,
        w: 0,
        d: 0,
        l: 0,
        gf: 0,
        ga: 0,
      });
    }
  }
  const ids = shuffle(g, g.clubs.map((_, i) => i).slice(1));
  ids.forEach((id, k) => {
    const c = g.clubs[id];
    c.division = k < 79 ? Math.floor(k / 20) : 4;
    c.level = Math.min(
      5,
      Math.max(1, 5 - c.division + Math.floor(rand(g) * 3) - 1),
    );
    c.players = Array.from({ length: 20 }, (_, i) =>
      prospect(g, c, i, i < 17 ? 19 + Math.floor(rand(g) * 14) : 18),
    );
  });
  g.brazil = { start: 1, cups: [], scores: [] };
  schedule(g);
}
export function prospect(g: Game, c: Club, i: number, age = 18) {
  const role = i % 20 < 2 ? 0 : i % 20 < 9 ? 1 : i % 20 < 15 ? 2 : 3;
  const base =
    34 +
    6 * (c.level ?? 2) +
    Math.floor(rand(g) * 8) +
    (rand(g) < 0.07 ? 9 : 0);
  return player(g, role, base, age);
}
function ring(g: Game, ids: number[], division: number) {
  const n = ids.length;
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      let a = ids[i],
        b = ids[n - 1 - i];
      if ((i === 0 ? r : i) % 2) [a, b] = [b, a];
      for (let leg = 0; leg < 2; leg++) {
        const round = r + 1 + leg * (n - 1);
        g.fixtures.push({
          a: leg ? b : a,
          b: leg ? a : b,
          day: g.day + 6 + 7 * (6 + (round - 1) * (division === 4 ? 2 : 1)),
          round,
          division,
          cup: false,
          friendly: false,
        });
      }
    }
    ids.splice(1, 0, ids.pop()!);
  }
}
function draw(g: Game, c: Cup) {
  const count = c.ids.length - 2 ** (Math.ceil(Math.log2(c.ids.length)) - 1);
  for (let i = 0; i < count * 2; i += 2)
    g.fixtures.push({
      a: c.ids[i],
      b: c.ids[i + 1],
      day: c.day,
      cup: true,
      friendly: false,
      tournament: c.name,
      round: c.round,
    });
}
export function schedule(g: Game) {
  const b = g.brazil!;
  b.start = g.day;
  b.cups = [];
  b.scores = [];
  const ids = g.clubs.map((_, i) => i);
  for (let d = 0; d < 5; d++) {
    const teams = ids.filter((id) => g.clubs[id].division === d);
    const size = d === 4 ? 10 : 20;
    for (let i = 0; i < teams.length; i += size) {
      const group = teams.slice(i, i + size);
      for (const id of group) g.clubs[id].group = i / size;
      ring(g, group, d);
    }
  }
  const cup = (
    name: string,
    entries: number[],
    offset: number,
    gap: number,
  ) => {
    const c = {
      name,
      ids: shuffle(g, entries),
      round: 1,
      day: g.day + offset,
      gap,
    };
    b.cups.push(c);
    draw(g, c);
  };
  for (const state of Object.keys(states))
    cup(
      "Estadual " + state,
      ids.filter((i) => g.clubs[i].uf === state),
      6,
      7,
    );
  cup("Copa do Brasil", ids.slice(), 44, 21);
  cup("Copa de Juniores", ids.slice(), 51, 21);
  g.cup = b.cups[27].ids;
}
export function progress(g: Game, today: Match[]) {
  const b = g.brazil!;
  for (const c of b.cups) {
    if (c.day !== g.day || c.ids.length === 1) continue;
    const games = today.filter((m) => m.tournament === c.name);
    for (const {
      a,
      b: away,
      day,
      score,
      pens,
      winner,
      tournament,
      round,
    } of games)
      b.scores.push({
        a,
        b: away,
        day,
        score,
        pens,
        winner,
        tournament,
        round,
      });
    c.ids = [...c.ids.slice(games.length * 2), ...games.map((m) => m.winner)];
    if (c.name === "Copa do Brasil") g.cup = c.ids;
    if (c.ids.length > 1) {
      c.day += c.gap;
      c.round++;
      draw(g, c);
    } else if (
      c.name === "Estadual " + team(g).uf ||
      !c.name.startsWith("Estadual")
    ) {
      g.mail.unshift(g.clubs[c.ids[0]].name + " venceu " + c.name);
      if (c.ids[0] === 0)
        pay(
          g,
          c.name === "Copa do Brasil"
            ? 100000
            : c.name === "Copa de Juniores"
              ? 30000
              : 50000,
          "Prêmio · " + c.name,
        );
    }
  }
}
export function accessLeaders(g: Game) {
  const groups = new Set<number>();
  return standings(g, 4, -1).filter((c) => {
    if (groups.has(c.group!)) return false;
    groups.add(c.group!);
    return true;
  });
}
export function promote(g: Game) {
  const tables = divisions.map((_, i) => standings(g, i, -1));
  const promoted = accessLeaders(g).slice(0, 4);
  for (let d = 0; d < 4; d++) {
    const up = d === 3 ? promoted : tables[d + 1].slice(0, 4);
    for (const c of up) c.division = d;
    for (const c of tables[d].slice(-4)) c.division = d + 1;
  }
  for (const c of g.clubs.slice(1)) {
    c.level = Math.max(
      1,
      Math.min(5, Math.round(((c.level ?? 1) + 5 - c.division!) / 2)),
    );
    const old = c.players.reduce((a, p) => (a.age > p.age ? a : p));
    const i = c.players.indexOf(old);
    c.players[i] = prospect(g, c, i);
  }
}
export function juniors(g: Game, id: number) {
  const c = g.clubs[id];
  const base = id
    ? []
    : g.academy.map((x) => x.p).filter((p) => p.age <= 20 && eligible(p));
  const local = {
    seed: ((id + 1) * 2654435761 + g.season) >>> 0,
    uid: 10000000 + id * 100,
  } as Game;
  const players = [
    ...base,
    ...c.players.filter((p) => p.age <= 20 && eligible(p)),
  ];
  for (let i = 0; players.length < 16; i++)
    players.push(prospect(local, c, i, 16 + (i % 4)));
  return { ...c, players: structuredClone(players) };
}
let patterns: { form: string; slots: number[] }[];
export function optimize(c: Club) {
  patterns ??= forms.map((form) => ({ form, slots: roles(form) }));
  const pool = c.players.filter(eligible);
  const values = pool.map((p) => [0, 1, 2, 3].map((role) => quality(p, role)));
  let best = -Infinity,
    form = forms[0],
    side: Player[] = [];

  // Atribuição de custo mínimo (algoritmo húngaro retangular).
  // Cada linha é uma vaga e cada coluna um atleta. A coluna 0 é auxiliar.
  const n = Math.min(pool.length, 11),
    m = pool.length;
  const u = new Int32Array(n + 1),
    v = new Int32Array(m + 1),
    assignment = new Int32Array(m + 1);
  const parent = new Int32Array(m + 1),
    cost = new Int32Array(m + 1),
    seen = new Uint8Array(m + 1);
  for (const pattern of patterns) {
    u.fill(0);
    v.fill(0);
    assignment.fill(0);
    for (let i = 1; i <= n; i++) {
      assignment[0] = i;
      let j = 0;
      cost.fill(1000000);
      seen.fill(0);
      do {
        seen[j] = 1;
        const row = assignment[j],
          role = pattern.slots[row - 1];
        let delta = 1000000,
          next = 0;
        for (let k = 1; k <= m; k++) {
          if (seen[k]) continue;
          const candidate = 100 - values[k - 1][role] - u[row] - v[k];
          if (candidate < cost[k]) {
            cost[k] = candidate;
            parent[k] = j;
          }
          if (cost[k] < delta) {
            delta = cost[k];
            next = k;
          }
        }
        for (let k = 0; k <= m; k++) {
          if (seen[k]) {
            u[assignment[k]] += delta;
            v[k] -= delta;
          } else cost[k] -= delta;
        }
        j = next;
      } while (assignment[j]);
      while (j !== 0) {
        const previous = parent[j];
        assignment[j] = assignment[previous];
        j = previous;
      }
    }
    const score = 100 * n + v[0];
    if (score > best) {
      best = score;
      form = pattern.form;
      side = [];
      for (let k = 1; k <= m; k++)
        if (assignment[k]) side[assignment[k] - 1] = pool[k - 1];
    }
  }
  return { form, side };
}
