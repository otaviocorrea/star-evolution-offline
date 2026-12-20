import * as BR from "./brasil";
import { spot, preset } from "./positions";
function tacticalEffect(plan: MatchPlan | undefined, sector: number) {
  if (!plan?.positions) return 0;
  return plan.positions.reduce((sum, id, j) => {
    const pos = spot(id);
    if (!pos?.role) return sum;
    const lane = pos.col < 2 ? 0 : pos.col > 4 ? 2 : 1;
    const push =
      (plan.instructions?.[j] || 0) +
      (pos.y < [0, 414, 298, 182][pos.role]
        ? 0.4
        : pos.y > [0, 414, 298, 182][pos.role]
          ? -0.4
          : 0);
    const weight = pos.role === 2 ? 0.5 : 1;
    return (
      sum + (sector === lane + 4 ? push : sector === lane ? -push : 0) * weight
    );
  }, 0);
}
export const skills = [
  "Força",
  "Velocidade",
  "Resistência",
  "Forma",
  "Reflexos",
  "Posicionamento",
  "Jogo aéreo",
  "Desarme",
  "Chute",
  "Armação",
  "Técnica",
  "Passe",
];
export const levels = [
  "Terrível",
  "Péssimo",
  "Ruim",
  "Fraco",
  "Razoável",
  "Bom",
  "Excelente",
  "Formidável",
  "Fenomenal",
  "Brilhante",
  "Magnífico",
  "Genial",
  "Titânico",
  "Lendário",
  "Divino",
];
export const forms = [
  "3-5-2",
  "3-4-3",
  "4-4-2",
  "4-3-3",
  "4-5-1",
  "5-4-1",
  "5-3-2",
];
export const lanes = ["Gol", "Defesa", "Meio", "Ataque"];
export const buildings = [
  "Estádio",
  "Alojamento",
  "Centro de treino",
  "Academia",
  "Lojas",
  "Clube social",
  "Marketing",
];
export const moves = [
  "Infiltração",
  "Chute de longe",
  "Cruzamento",
  "Falta direta",
  "Pênalti",
  "Escanteio",
  "Contra-ataque",
];
export const days = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];
export const money = (n: number) =>
  n.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
export const round = Math.round;
const clamp = (x: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, x));
export type Player = {
  id: number;
  name: string;
  age: number;
  s: number[];
  talent: number;
  energy: number;
  injury: number;
  ban: number;
  goals: number;
  games: number;
  last: number[];
  played: number[];
};
export type Club = {
  uf?: string;
  division?: number;
  group?: number;
  level?: number;
  name: string;
  players: Player[];
  pts: number;
  gf: number;
  ga: number;
  w: number;
  d: number;
  l: number;
};
type Listing = {
  origin?: number;
  p: Player;
  start?: number;
  price: number;
  end: number;
  leader: string;
  seller: boolean;
};
export type MatchPlan = {
  form: string;
  selected: number[];
  captain: number;
  free: number;
  pen: number;
  style: number;
  positions?: number[];
  bench?: number[];
  instructions?: number[];
};
export type Fixture = {
  division?: number;
  tournament?: string;
  round?: number;
  plan?: MatchPlan;
  a: number;
  b: number;
  day: number;
  cup: boolean;
  friendly: boolean;
};
export type Event = {
  minute: number;
  side: number;
  text: string;
  goal: boolean;
  player?: number;
  assist?: number;
  card?: boolean;
  injury?: boolean;
  sub?: number;
  shootout?: boolean;
};
export type Rating = {
  name: string;
  n: number;
  id?: number;
  slot?: number;
  entry?: number;
  exit?: number;
};
export type Match = Fixture & {
  score: number[];
  events: Event[];
  pos: number;
  shots: number[];
  crowd: number;
  winner: number;
  pens?: number[];
  power: number[][];
  ratings: Rating[][];
  positionsAtStart?: number[][];
  clubNames?: string[];
  homeKit?: { type: number; colors: string[] };
  seats?: number;
  stadiumName?: string;
  shootout?: { side: number; name: string; scored: boolean }[];
};
export type Proposal = {
  club: number;
  player: number;
  price: number;
  end: number;
};
export type Crest = {
  shape: number;
  mark: number;
  primary: string;
  secondary: string;
  ink: string;
  year: string;
  label: string;
  image?: string;
};
export type Game = {
  brazil?: BR.Brazil;
  pendingReport?: number;
  lastSeasonMatch?: Match;
  crest?: Crest;
  positions?: number[];
  bench?: number[];
  instructions?: number[];
  version: 1;
  proposals?: Proposal[];
  agents?: {
    id: number;
    name: string;
    initial: number;
    day: number;
    price: number;
    earned: number;
  }[];
  owner?: string;
  region?: string;
  kit?: number;
  colors?: string[];
  announcement?: string;
  seed: number;
  uid: number;
  day: number;
  season: number;
  clubs: Club[];
  cash: number;
  fans: number;
  form: string;
  selected: number[];
  captain: number;
  free: number;
  pen: number;
  style: number;
  focus: number;
  physical: number;
  intensity: number;
  target: number;
  coach: number;
  trainer: number;
  medical: number;
  fac: number[];
  marketing: number;
  stadium?: string;
  stands?: Stand[];
  work: null | { key: number; end: number; sector?: number; plan?: Stand };
  academy: { p: Player; weeks: number }[];
  scouted: number;
  offers: Listing[];
  fixtures: Fixture[];
  results: Match[];
  mail: string[];
  ledger: { day: number; amount: number; title: string }[];
  history: string[];
  cup: number[];
  starters: number[];
};
export function rand(g: Game) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
const int = (g: Game, n: number) => Math.floor(rand(g) * n);
const pick = <T>(g: Game, arr: T[]) => arr[int(g, arr.length)];
export const mean = (a: number[]) =>
  a.reduce((s, v) => s + v, 0) / Math.max(1, a.length);
export const overall = (p: Player) => round(mean(p.s));
/** Qualidade do atleta na melhor posição, sem o efeito da energia do dia. */
export const rating = (p: Player) =>
  Math.max(...weights.map((w) => mean(w.map((i) => p.s[i]))));
/** Valor de mercado: habilidade na posição, com prêmio de juventude. */
export const value = (p: Player) =>
  round(
    ((rating(p) / 55.5) ** 4 * 60000 * Math.max(0.3, 1 + (28 - p.age) / 30)) /
      100,
  ) * 100;
/** Salário semanal: depende só do que o atleta entrega hoje. Cai após os 31. */
export const wage = (p: Player) =>
  round(
    250 +
      468 *
        (rating(p) / 50) ** 3 *
        (p.age > 31 ? Math.max(0.7, 1 - (p.age - 31) * 0.04) : 1),
  );
const weights = [
  [4, 4, 5, 6, 3],
  [7, 7, 5, 6, 0, 1],
  [9, 9, 11, 10, 2, 7],
  [8, 8, 10, 1, 5, 6],
];
export const quality = (p: Player, role: number) =>
  round(mean(weights[role].map((i) => p.s[i])) * (0.65 + 0.0035 * p.energy));
export const roles = (form: string) =>
  [
    0,
    ...form.split("-").flatMap((v, i) => Array(Number(v)).fill(i + 1)),
  ] as number[];
export const eligible = (p: Player) => !p.injury && !p.ban;
export function player(
  g: Game,
  role: number,
  base: number,
  age = 18 + int(g, 15),
): Player {
  const first =
    "Caio André Téo Breno Vítor Lucas Igor Pedro Enzo Marcos Bruno Rafael Yuri André Gil Artur Davi Hugo Natan Felipe Ícaro Daniel Bento Erick Jonas Miguel Otávio Diego Alex".split(
      " ",
    );
  const last =
    "Barreto Garcia Santos Araújo Motta Costa Oliveira Bastos Nunes Xavier Souza Klein Freitas Paiva Esteves Torres Maia Borges Melo Vieira Lima Alves Farias Dias Ramos Brito Neves".split(
      " ",
    );
  const s = skills.map((_, i) =>
    clamp(base + int(g, 25) - 12 + (weights[role].includes(i) ? 9 : 0), 10, 95),
  );
  return {
    id: ++g.uid,
    name: pick(g, first) + " " + pick(g, last),
    age,
    s,
    talent: 0.75 + rand(g) * 0.5,
    energy: 100,
    injury: 0,
    ban: 0,
    goals: 0,
    games: 0,
    last: [],
    played: [],
  };
}
export const team = (g: Game) => g.clubs[0];
export function lineup(c: Club, f: string, ids: number[] = []) {
  const pool = c.players.filter(eligible);
  return roles(f)
    .map((role, i) => {
      const p =
        pool.find((p) => p.id === ids[i]) ||
        pool.sort(
          (a, b) =>
            Number(ids.includes(a.id, i + 1)) -
              Number(ids.includes(b.id, i + 1)) ||
            quality(b, role) - quality(a, role),
        )[0];
      if (p) pool.splice(pool.indexOf(p), 1);
      return p;
    })
    .filter(Boolean);
}
export function best(g: Game) {
  g.selected = lineup(team(g), g.form).map((p) => p.id);
}
export function formation(g: Game) {
  return lineup(team(g), g.form, g.selected);
}
export function standings(
  g: Game,
  division = team(g).division,
  group = team(g).group,
) {
  return g.clubs
    .filter(
      (c) =>
        c.division === division &&
        (division !== 4 || group === -1 || c.group === group),
    )
    .sort(
      (a, b) =>
        b.pts - a.pts ||
        b.gf - b.ga - (a.gf - a.ga) ||
        b.gf - a.gf ||
        a.name.localeCompare(b.name),
    );
}
export const week = (g: Game) => Math.floor((g.day - 1) / 7) + 1;
export const date = (day: number) =>
  new Date(Date.UTC(2026, 0, 4 + day)).toLocaleDateString("pt-BR", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
  });
function mail(g: Game, s: string) {
  g.mail.unshift(date(g.day) + " · " + s);
  g.mail.length = Math.min(60, g.mail.length);
}
export function pay(g: Game, amount: number, title: string) {
  g.cash += round(amount);
  g.ledger.unshift({ amount: round(amount), title, day: g.day });
  g.ledger.length = Math.min(g.ledger.length, 500);
}
function league(g: Game) {
  const ring = g.clubs.map((_, i) => i);
  for (let r = 0; r < 7; r++) {
    for (let i = 0; i < 4; i++) {
      let a = ring[i],
        b = ring[7 - i];
      if ((i + r) % 2) [a, b] = [b, a];
      for (let leg = 0; leg < 2; leg++)
        g.fixtures.push({
          a: leg ? b : a,
          b: leg ? a : b,
          day: g.day + 6 + 7 * r + 49 * leg,
          cup: false,
          friendly: false,
        });
    }
    ring.splice(1, 0, ring.pop()!);
  }
  g.cup = [...ring];
  scheduleCup(g, g.day + 16);
}
function scheduleCup(g: Game, day: number) {
  for (let i = 0; i < g.cup.length; i += 2) {
    let [a, b] = g.cup.slice(i, i + 2);
    if (rand(g) < 0.5) [a, b] = [b, a];
    g.fixtures.push({ a, b, day, cup: true, friendly: false });
  }
}
function refill(g: Game) {
  while (g.offers.filter((o) => !o.seller).length < 6) {
    const origin = g.brazil ? 1 + int(g, g.clubs.length - 1) : undefined;
    const club = origin ? g.clubs[origin] : undefined;
    const index = club ? int(g, club.players.length) : 0;
    const p = club
      ? club.players[index]
      : player(g, int(g, 4), 39 + int(g, 24));
    if (club) club.players[index] = BR.prospect(g, club, index);
    g.offers.push({
      p,
      origin,
      price: round(value(p) * (0.42 + rand(g) * 0.55)),
      leader: "",
      end: g.day + 2 + int(g, 5),
      seller: false,
    });
  }
}
export function newGame(
  name = "Clube local",
  seed = Date.now() >>> 0,
  uf?: string,
): Game {
  const g: Game = {
    version: 1,
    seed,
    uid: 0,
    day: 1,
    season: 1,
    clubs: [],
    cash: 320000,
    fans: 1850,
    form: "4-4-2",
    selected: [],
    captain: 0,
    free: 0,
    pen: 0,
    style: 1,
    focus: 11,
    physical: -1,
    intensity: 2,
    target: 2,
    coach: 1,
    trainer: 1,
    medical: 2,
    fac: [2, 0, 1, 1, 0, 0, 0],
    marketing: 0,
    work: null,
    academy: [],
    scouted: 0,
    offers: [],
    fixtures: [],
    results: [],
    mail: [],
    ledger: [],
    history: [],
    cup: [],
    starters: [],
  };
  g.clubs = (
    uf
      ? [name]
      : [
          name,
          "União do Vale",
          "Ferroviário Azul",
          "Porto Norte",
          "Atlético Serrano",
          "Vila Nova Sul",
          "Real da Lagoa",
          "Aurora FC",
        ]
  ).map((name, i) => ({
    name,
    players: Array.from({ length: 20 }, (_, j) =>
      player(
        g,
        j < 2 ? 0 : j < 9 ? 1 : j < 15 ? 2 : 3,
        43 + (i ? int(g, 11) : 5),
      ),
    ),
    pts: 0,
    gf: 0,
    ga: 0,
    w: 0,
    d: 0,
    l: 0,
  }));
  best(g);
  g.captain = g.selected[6];
  g.free = g.selected[8];
  g.pen = g.selected[9];
  if (uf) BR.populate(g, uf);
  else league(g);
  refill(g);
  mail(
    g,
    "Bem-vindo ao clube. Revise a escalação antes de domingo e escolha o foco de treino até quinta.",
  );
  return g;
}
export const reserved = (g: Game) =>
  g.offers.reduce((v, o) => v + (o.leader === "Você" ? o.price : 0), 0);
export const minimum = (o: Listing) =>
  o.leader ? o.price + Math.max(100, Math.ceil(0.02 * o.price)) : o.price;
export function bid(g: Game, o: Listing) {
  if (
    !g.offers.includes(o) ||
    o.seller ||
    o.leader === "Você" ||
    g.cash - reserved(g) < minimum(o)
  )
    return false;
  o.start ??= o.price;
  o.price = minimum(o);
  o.leader = "Você";
  return true;
}
export function sell(g: Game, p: Player, start: number) {
  const roster = team(g).players;
  if (
    !roster.includes(p) ||
    roster.length <= 12 ||
    start < 0 ||
    !Number.isSafeInteger(start) ||
    start > 10000000 ||
    g.cash - reserved(g) < start * 0.04
  )
    return false;
  pay(g, -start * 0.04, "Taxa de leilão");
  roster.splice(roster.indexOf(p), 1);
  g.offers.push({ seller: true, price: start, p, end: g.day + 4, leader: "" });
  return true;
}
function market(g: Game) {
  for (const o of g.offers) {
    if (rand(g) < 0.34 && minimum(o) < value(o.p) * (1 + rand(g) * 0.45)) {
      if (o.leader === "Você") mail(g, "Lance superado por " + o.p.name);
      o.start ??= o.price;
      o.price = Math.max(
        minimum(o),
        round(value(o.p) * (0.45 + rand(g) * 0.32)),
      );
      o.leader = pick(
        g,
        g.clubs.slice(1).filter((_, i) => i + 1 !== o.origin),
      ).name;
    }
    if (o.end !== g.day) continue;
    if (g.brazil && o.leader !== "Você") {
      const buyer = o.leader
        ? g.clubs.slice(1).find((c) => c.name === o.leader)
        : o.origin
          ? g.clubs[o.origin]
          : undefined;
      if (buyer) {
        if (buyer.players.length < 23) buyer.players.push(o.p);
        else {
          const weakest = buyer.players.reduce((a, p) =>
            overall(p) < overall(a) ? p : a,
          );
          buyer.players[buyer.players.indexOf(weakest)] = o.p;
        }
      }
    }
    if (o.seller && o.leader) {
      pay(g, o.price, "Venda · " + o.p.name);
      mail(g, o.p.name + " vendido por " + money(o.price));
    } else if (o.seller || o.leader === "Você") {
      team(g).players.push(o.p);
      if (!o.seller) pay(g, -o.price, "Compra · " + o.p.name);
      mail(
        g,
        o.p.name + (o.seller ? " voltou sem propostas." : " contratado!"),
      );
    }
  }
  g.offers = g.offers.filter((o) => o.end > g.day);
  refill(g);
}

// Ofertas diretas: nada aqui consome a semente; as respostas derivam dela, do
// dia e dos envolvidos, então repetir a mesma oferta no mesmo dia dá o mesmo
// resultado.
function mixed(...n: number[]) {
  let h = 2166136261;
  for (const x of n) {
    h = Math.imul(h ^ (x | 0), 16777619);
    h ^= h >>> 15;
    h = Math.imul(h, 2246822507);
    h ^= h >>> 13;
  }
  return (h >>> 0) / 4294967296;
}
const hundreds = (n: number) => Math.max(100, round(n / 100) * 100);
export const minRoster = 12;
export function askingPrice(g: Game, club: number, p: Player) {
  const c = g.clubs[club];
  const rank = c.players
    .slice()
    .sort((a, b) => overall(b) - overall(a) || a.id - b.id)
    .findIndex((q) => q.id === p.id);
  const role = rank < 3 ? 1.5 : rank < 11 ? 1.2 : 1;
  const size = c.players.length <= 14 ? 1.25 : c.players.length >= 21 ? 0.9 : 1;
  const mood = 0.92 + 0.16 * mixed(g.seed, g.day, club, p.id);
  return hundreds(value(p) * role * size * mood);
}
export type Answer = {
  verdict: "accept" | "counter" | "refuse" | "invalid";
  ask: number;
  reason: string;
};
export function evaluate(
  g: Game,
  club: number,
  id: number,
  price: number,
): Answer {
  const c = g.clubs[club];
  const p = club > 0 && c?.players.find((q) => q.id === id);
  if (!p || !Number.isSafeInteger(price) || price <= 0 || price > 1e8)
    return { verdict: "invalid", ask: 0, reason: "Oferta inválida." };
  if (c.players.length <= minRoster)
    return {
      verdict: "refuse",
      ask: 0,
      reason: c.name + " precisa manter ao menos 12 jogadores.",
    };
  const ask = askingPrice(g, club, p);
  if (price >= ask)
    return { verdict: "accept", ask, reason: c.name + " aceitou a oferta." };
  if (price >= ask * 0.85)
    return {
      verdict: "counter",
      ask,
      reason: c.name + " pede " + money(ask) + " por " + p.name + ".",
    };
  return {
    verdict: "refuse",
    ask,
    reason: c.name + " recusou: a oferta ficou muito abaixo do esperado.",
  };
}
function replacement(g: Game, c: Club, index: number) {
  c.players[index] = g.brazil
    ? BR.prospect(g, c, index)
    : player(g, int(g, 4), 41, 18);
}
export function offer(g: Game, club: number, id: number, price: number) {
  const answer = evaluate(g, club, id, price);
  if (answer.verdict === "invalid") return answer;
  if (g.cash - reserved(g) - price < -500000)
    return {
      ...answer,
      verdict: "invalid" as const,
      reason: "Saldo insuficiente, considerando as propostas em aberto.",
    };
  if (answer.verdict !== "accept") return answer;
  const c = g.clubs[club];
  const index = c.players.findIndex((q) => q.id === id);
  const p = c.players[index];
  replacement(g, c, index);
  team(g).players.push(p);
  pay(g, -price, "Compra · " + p.name);
  mail(g, p.name + " contratado de " + c.name + " por " + money(price));
  return answer;
}
function proposals(g: Game) {
  const mineNow = team(g).players;
  const list = (g.proposals ?? []).filter(
    (x) => x.end >= g.day && mineNow.some((p) => p.id === x.player),
  );
  if (
    list.length < 3 &&
    mineNow.length > minRoster &&
    g.clubs.length > 1 &&
    mixed(g.seed, g.day, 1) < 0.3
  ) {
    const open = mineNow.filter((p) => !list.some((x) => x.player === p.id));
    const p = open[Math.floor(mixed(g.seed, g.day, 2) * open.length)];
    const club = 1 + Math.floor(mixed(g.seed, g.day, 3) * (g.clubs.length - 1));
    if (p) {
      const price = hundreds(value(p) * (0.85 + 0.5 * mixed(g.seed, g.day, 4)));
      list.push({ club, player: p.id, price, end: g.day + 3 });
      mail(
        g,
        g.clubs[club].name + " oferece " + money(price) + " por " + p.name,
      );
    }
  }
  if (list.length || g.proposals) g.proposals = list;
}
export function answerProposal(g: Game, id: number, accept: boolean) {
  const x = g.proposals?.find((v) => v.player === id);
  if (!x) return false;
  const roster = team(g).players;
  const p = roster.find((q) => q.id === id);
  if (accept && (!p || roster.length <= minRoster)) return false;
  g.proposals = g.proposals!.filter((v) => v !== x);
  if (!accept) return true;
  const buyer = g.clubs[x.club];
  roster.splice(roster.indexOf(p!), 1);
  if (buyer.players.length < 23) buyer.players.push(p!);
  else {
    const weakest = buyer.players.reduce((a, q) =>
      overall(q) < overall(a) ? q : a,
    );
    buyer.players[buyer.players.indexOf(weakest)] = p!;
  }
  pay(g, x.price, "Venda · " + p!.name);
  pay(g, -x.price * 0.04, "Taxa de venda");
  mail(g, p!.name + " vendido a " + buyer.name + " por " + money(x.price));
  return true;
}
/** Limite de torcida do mercado de cada divisão (Séries A a D e Liga de Acesso). */
export const fanCap = (g: Game) =>
  [60000, 40000, 25000, 15000, 15000][team(g).division ?? 4] ?? 15000;
export const capacity = (g: Game) => 1000 + 500 * g.fac[0];
export const cost = (g: Game, i: number) =>
  i === 0 ? 48000 : 25000 * (g.fac[i] + 1);
export const beds = (g: Game) => Math.min(5, g.fac[1]) * 5;
export function build(g: Game, i: number) {
  if (
    g.work ||
    g.fac[i] >= (i === 0 ? 166 : 6) ||
    g.cash - reserved(g) - cost(g, i) < -500000
  )
    return false;
  pay(g, -cost(g, i), buildings[i]);
  g.work = { key: i, end: g.day + 7 };
  return true;
}
export const scoutFees = [2000, 6000, 12000, 22000];
export function scout(g: Game, i: number) {
  if (
    g.scouted === week(g) ||
    beds(g) <= g.academy.length ||
    g.cash - reserved(g) < scoutFees[i]
  )
    return false;
  pay(g, -scoutFees[i], "Busca de juniores");
  g.scouted = week(g);
  g.academy.push({
    p: player(g, int(g, 4), 30 + i * 4 + int(g, 10), 15 + int(g, 3)),
    weeks: 3 + int(g, 6),
  });
  return true;
}
export function friendly(g: Game) {
  const day = (week(g) - 1) * 7 + 3;
  if (g.day >= day || g.fixtures.some((f) => f.day === day)) return false;
  g.fixtures.push({
    a: 0,
    b: 1 + int(g, g.clubs.length - 1),
    friendly: true,
    cup: false,
    day,
  });
  return true;
}
export function powers(
  players: Player[],
  form: string,
  style: number,
  captain: number,
  plan?: MatchPlan,
) {
  const rs = roles(form);
  const q = players.map((p, i) => quality(p, rs[i]));
  const morale = players.some((p) => p.id === captain) ? 1 : 0;
  function side(role: number, i: number) {
    const a = q.filter((_, j) => rs[j] === role);
    const wide = a[round((i * (a.length - 1)) / 2)] || 0;
    return (
      mean(a) * 0.5 +
      wide * 0.5 +
      (a.length - (role === 1 ? 4 : 2)) * (role === 1 ? 5 : 3)
    );
  }
  return [0, 1, 2, 3, 4, 5, 6].map((i) =>
    round(
      morale +
        tacticalEffect(plan, i) +
        (i === 3
          ? mean(q.filter((_, j) => rs[j] === 2)) +
            3.5 * (rs.filter((r) => r === 2).length - 4)
          : i < 3
            ? side(1, i) * 0.7 + (q[0] || 0) * 0.3 - 4 * (style - 1)
            : side(3, i - 4) + 4 * (style - 1)),
    ),
  );
}
export const mine = (f: Pick<Fixture, "a" | "b">) => f.a === 0 || f.b === 0;
export const competition = (f: Fixture) =>
  f.tournament ??
  (f.cup
    ? "Copa das Estrelas"
    : f.friendly
      ? "Amistoso"
      : (BR.divisions[f.division ?? -1] ?? "Liga Nacional"));
export const upcoming = (g: Game) =>
  g.fixtures.filter(mine).sort((a, b) => a.day - b.day);
function match(g: Game, f: Fixture): Match {
  const ids = [f.a, f.b],
    junior = f.tournament === "Copa de Juniores",
    clubs = ids.map((i) => (junior ? BR.juniors(g, i) : g.clubs[i]));
  const plan = junior
    ? {
        ...g,
        positions: undefined,
        instructions: undefined,
        bench: undefined,
        style: 1,
      }
    : (f.plan ?? g);
  const auto = clubs.map((c, i) =>
    g.brazil && (ids[i] || junior) ? BR.optimize(c) : undefined,
  );
  const fs = ids.map(
    (i, j) => auto[j]?.form ?? (i ? pick(g, forms) : plan.form),
  );
  const sides = clubs.map(
    (c, i) =>
      auto[i]?.side ??
      (ids[i] ? lineup(c, fs[i]) : lineup(c, plan.form, plan.selected)),
  );
  const power = sides.map((s, i) =>
    powers(
      s,
      fs[i],
      ids[i] ? 1 : plan.style,
      ids[i] ? s[0]?.id : plan.captain,
      ids[i] ? undefined : plan,
    ),
  );
  const pos = round(clamp(52 + (power[0][3] - power[1][3]) * 0.8, 24, 76));
  const m: Match = {
    ...f,
    power,
    pos,
    score: [0, 0],
    events: [],
    winner: -1,
    shots: [0, 0],
    crowd: Math.min(
      f.a ? 9000 : capacity(g),
      round(
        (f.a ? 4200 : g.fans) *
          (0.75 + rand(g) * 0.65) *
          (f.friendly ? 0.55 : 1),
      ),
    ),
    clubNames: clubs.map((c) => c.name),
    ...(ids.includes(0) && g.colors
      ? { homeKit: { type: g.kit ?? 21, colors: g.colors.slice() } }
      : ids.includes(0) && g.kit
        ? {
            homeKit: {
              type: g.kit,
              colors: ["#0080ff", "#f9f9f9", "#000000", "#0080ff"],
            },
          }
        : {}),
    ...(f.a === 0
      ? { stadiumName: g.stadium || "Monumental de " + clubs[0].name }
      : {}),
    positionsAtStart: fs.map((form, i) =>
      ids[i] ? preset(form) : (plan.positions ?? preset(form)),
    ),
    ratings: sides.map((s) =>
      s.map((p, slot) => ({ id: p.id, slot, name: p.name, n: 6, entry: 0 })),
    ),
  };
  if (f.a === 0)
    m.seats = Math.round(
      (m.crowd *
        stadiumSectors(g).reduce(
          (sum, s) => sum + (s.seat === 2 ? s.count : 0),
          0,
        )) /
        capacity(g),
    );
  const active = m.ratings.map((rows) => rows.slice());
  const event = (
    minute: number,
    side: number,
    text: string,
    goal = false,
    detail: Partial<Event> = {},
  ) => m.events.push({ minute, side, text, goal, ...detail });
  event(0, -1, "Apita o juiz. Bola rolando, começa o jogo!");
  const benched = new Set<number>();
  function used(p: Player, i: number, j: number) {
    p.games++;
    p.energy = clamp(p.energy - 34 + p.s[2] * 0.15);
    p.played.push(roles(fs[i])[j]);
  }
  sides.forEach((s, i) => s.forEach((p, j) => used(p, i, j)));
  if (sides.some((s) => s.length < 7)) {
    const loser = sides[0].length < 7 ? 0 : 1;
    m.score[1 - loser] = 3;
    event(0, loser, "W.O. · Menos de sete jogadores disponíveis.");
  } else
    for (let min = 1; min <= 90; min++) {
      if (min === 46) {
        event(45, -1, "FIM DO PRIMEIRO TEMPO.");
        event(46, -1, "A bola volta a rolar para o segundo tempo.");
      }
      const side = rand(g) * 100 < pos ? 0 : 1,
        opp = 1 - side,
        players = sides[side];
      if (players.filter((p) => !p.injury).length < 7) {
        m.score[opp] = Math.max(m.score[opp], m.score[side] + 3);
        event(min, side, "W.O. · Partida interrompida por falta de jogadores.");
        break;
      }
      if (rand(g) < 0.041) {
        const j = players.indexOf(
            pick(
              g,
              players.filter((p) => !p.injury),
            ),
          ),
          p = players[j],
          hurt = rand(g) < 0.24;
        if (hurt) {
          p.injury = 3 + int(g, 9);
          benched.add(p.id);
          const preferred = ids[side] ? 0 : plan.bench?.[roles(fs[side])[j]];
          const sub = clubs[side].players
            .filter(
              (x) => eligible(x) && !players.includes(x) && !benched.has(x.id),
            )
            .sort(
              (a, b) =>
                Number(b.id === preferred) - Number(a.id === preferred) ||
                quality(b, roles(fs[side])[j]) - quality(a, roles(fs[side])[j]),
            )[0];
          active[side][j].exit = min;
          if (sub) {
            players[j] = sub;
            used(sub, side, j);
            const replacement = {
              name: sub.name,
              n: 6,
              id: sub.id,
              slot: j,
              entry: min,
            };
            active[side][j] = replacement;
            m.ratings[side].push(replacement);
            power[side] = powers(
              players,
              fs[side],
              ids[side] ? 1 : plan.style,
              ids[side] ? players[0].id : plan.captain,
              ids[side] ? undefined : plan,
            );
          }
          event(
            min,
            side,
            p.name +
              " se lesionou. " +
              (sub ? "Entra " + sub.name + "." : "Sem reservas."),
            false,
            { player: p.id, injury: true, ...(sub ? { sub: sub.id } : {}) },
          );
        } else {
          event(min, side, "Cartão amarelo para " + p.name + ".", false, {
            player: p.id,
            card: true,
          });
          active[side][j].n -= 0.5;
        }
        continue;
      }
      if (rand(g) > 0.15) {
        if (min % 15 === 0 && min < 90 && min !== 45)
          event(
            min,
            -1,
            clubs[pos >= 50 ? 0 : 1].name +
              " mantém " +
              Math.max(pos, 100 - pos) +
              "% da posse de bola. O placar é " +
              m.score.join(" a ") +
              ".",
          );
        continue;
      }
      const lane = int(g, 3),
        kind = pick(g, [0, 0, 0, 1, 1, 2, 2, 3, 4, 5, 6, 6]);
      const designated =
        ids[side] === 0
          ? kind === 4
            ? plan.pen
            : kind === 3
              ? plan.free
              : 0
          : 0;
      const shooter =
        players.find((p) => p.id === designated && !p.injury) ||
        pick(g, players.filter((p) => !p.injury).slice(rand(g) < 0.7 ? -2 : 1));
      const action = [10, 8, 6, 8, 8, 6, 1][kind];
      const edge = power[side][lane + 4] - power[opp][2 - lane];
      const chance =
        kind === 4
          ? 0.74
          : clamp(
              0.165 + edge * 0.006 + (shooter.s[action] - 50) * 0.002,
              0.045,
              0.58,
            );
      const goal = rand(g) < chance;
      const desc =
        moves[kind] +
        ([0, 1, 2, 6].includes(kind)
          ? [" pela esquerda", " pelo meio", " pela direita"][lane]
          : "");
      m.shots[side]++;
      const passer =
        goal && [0, 2, 5, 6].includes(kind)
          ? players
              .filter((p) => p !== shooter && !p.injury)
              .sort((a, b) => b.s[11] - a.s[11])[0]
          : undefined;
      if (goal) {
        if (passer) active[side][players.indexOf(passer)].n += 0.5;
        m.score[side]++;
        shooter.goals++;
        active[side][players.indexOf(shooter)].n += 1.5;
      }
      const outcome = goal
        ? " balança a rede!"
        : pick(g, [
            " manda por cima.",
            " para no goleiro.",
            " acerta a trave.",
            " é bloqueado.",
          ]);
      // Reward observable contributions and distinguish keepers in goalless matches.
      const finisher = active[side][players.indexOf(shooter)];
      const keeper = active[opp][0];
      if (!goal) finisher.n += outcome.includes("trave") ? 0.1 : -0.1;
      if (keeper && keeper.exit === undefined) {
        if (outcome.includes("goleiro")) keeper.n += kind === 4 ? 0.9 : 0.3;
        if (goal && kind !== 4) keeper.n -= 0.25;
      }
      event(
        min,
        side,
        (goal ? "GOL! " : "") +
          (passer ? "Passe de " + passer.name + ". " : "") +
          desc +
          " · " +
          shooter.name +
          outcome,
        goal,
        { player: shooter.id, ...(passer ? { assist: passer.id } : {}) },
      );
    }
  if (m.score[0] === m.score[1] && f.cup) {
    const pens = [0, 0];
    m.shootout = [];
    for (let i = 0; i < 5 || pens[0] === pens[1]; i++) {
      for (let j = 0; j < 2; j++) {
        const scored = rand(g) < 0.74;
        if (scored) pens[j]++;
        const kickers = sides[j]
          .filter((p) => !p.injury)
          .sort(
            (a, b) =>
              (ids[j]
                ? 0
                : Number(b.id === plan.pen) - Number(a.id === plan.pen)) ||
              b.s[8] - a.s[8],
          );
        m.shootout.push({
          side: j,
          name: kickers[i % kickers.length]?.name ?? clubs[j].name,
          scored,
        });
      }
    }
    m.pens = pens;
    event(90, -1, "Pênaltis · " + pens.join(" × "), false, { shootout: true });
  }
  for (const row of m.ratings.flat())
    row.n = Math.max(0, Math.min(10, Math.round(row.n * 10) / 10));
  const result = m.pens || m.score;
  if (result[0] !== result[1]) m.winner = ids[result[0] > result[1] ? 0 : 1];
  if (!f.cup && !f.friendly)
    clubs.forEach((c, i) => {
      c.gf += m.score[i];
      c.ga += m.score[1 - i];
      if (m.winner === ids[i]) {
        c.pts += 3;
        c.w++;
      } else if (m.winner < 0) {
        c.pts++;
        c.d++;
      } else c.l++;
    });
  if (f.a === 0) pay(g, m.crowd * 12, "Bilheteria · " + clubs[1].name);
  if (mine(f)) {
    g.fans = Math.min(
      fanCap(g),
      Math.max(400, g.fans + (m.winner === 0 ? 65 : m.winner < 0 ? 6 : -28)),
    );
    mail(
      g,
      competition(f) +
        " · " +
        clubs[0].name +
        " " +
        m.score.join(" × ") +
        " " +
        clubs[1].name,
    );
  }
  event(
    90,
    -1,
    "Fim de jogo. " +
      (m.winner < 0 ? "Empate." : "Vitória de " + g.clubs[m.winner].name + "."),
  );
  return m;
}
function train(g: Game) {
  for (const c of g.clubs)
    for (const p of c.players) {
      const home = c === team(g);
      const gain = (home ? g.coach : 1) * 0.14 + 0.35;
      const full = p.played.includes(g.target);
      const age = clamp((36 - p.age) / 14, 0.15, 1.45);
      const tech = home ? g.focus : 4 + int(g, 8);
      const before = [...p.s];
      const factor = p.injury ? 0 : age * p.talent;
      p.s[tech] = clamp(
        p.s[tech] +
          gain *
            factor *
            (home ? (full ? 1 : 0.4) * (1 + g.fac[2] * 0.12) : 0.7),
      );
      const phys = home ? g.physical : -1;
      for (let i = 0; i < 4; i++)
        if (phys === -1 || phys === i)
          p.s[i] = clamp(
            p.s[i] +
              factor *
                (phys === -1 ? 0.29 : 0.92) *
                (home
                  ? (0.5 + g.intensity * 0.22) *
                    (1 + 0.1 * (g.trainer + g.fac[2] + g.fac[3]))
                  : 1),
          );
      if (home) p.energy = clamp(p.energy - g.intensity * 3);
      if (home || !g.brazil) p.last = p.s.map((v, i) => v - before[i]);
      else p.s = p.s.map((x) => round(x * 100) / 100);
      p.played = [];
    }
  for (const j of g.academy)
    if (j.weeks > 0) {
      j.weeks--;
      j.p.s = j.p.s.map((x) =>
        clamp(
          x +
            j.p.talent * (0.4 + g.fac[1] * 0.16 + (g.fac[2] + g.fac[3]) * 0.08),
        ),
      );
      if (!j.weeks) mail(g, j.p.name + " já pode subir ao profissional.");
    }
  mail(
    g,
    "Treino concluído · " +
      skills[g.focus] +
      " e " +
      (skills[g.physical] || "físico geral") +
      ".",
  );
}
export function expenses(g: Game) {
  return (
    team(g).players.reduce((s, p) => s + wage(p), 0) +
    g.fac.reduce((s, v) => s + v * 650, 0) +
    (g.coach + g.trainer) * 1500
  );
}
export function agent(g: Game, id: number) {
  const p = g.clubs
    .slice(1)
    .flatMap((c) => c.players)
    .find((x) => x.id === id);
  if (!p || g.agents?.some((a) => a.id === id)) return false;
  const price = round(value(p) * 0.025);
  if (g.cash - reserved(g) < price) return false;
  pay(g, -price, "Agenciamento · " + p.name);
  (g.agents ??= []).push({
    id,
    name: p.name,
    price,
    day: g.day,
    initial: value(p),
    earned: 0,
  });
  return true;
}
function finances(g: Game) {
  for (const a of g.agents || []) {
    const from = g.clubs.find((c) => c.players.some((p) => p.id === a.id));
    if (!from || rand(g) > 0.1) continue;
    const to = pick(
      g,
      g.clubs.slice(1).filter((c) => c !== from),
    );
    const i = from.players.findIndex((p) => p.id === a.id),
      j = int(g, to.players.length);
    const p = from.players[i];
    from.players[i] = to.players[j];
    to.players[j] = p;
    const fee = round(value(p) * 0.05);
    a.earned += fee;
    pay(g, fee, "Comissão · " + p.name);
    mail(g, p.name + " foi para " + to.name + ". Comissão de " + money(fee));
  }
  g.marketing += (g.fac[6] - g.marketing) * 0.3;
  g.fans += round(
    g.marketing * 15 * Math.max(0, 1 - g.fans / fanCap(g)),
  );
  pay(g, 13000 + g.fans * 2, "Patrocínio e sócios");
  pay(
    g,
    round(g.fans * (g.fac[4] * 0.45 + g.fac[5] * 0.3)),
    "Lojas e clube social",
  );
  pay(g, -expenses(g), "Folha e manutenção");
  // 5% ao mês, cobrados em quatro semanas (1,25% por semana).
  if (g.cash < 0) pay(g, g.cash * 0.0125, "Juros de 5% ao mês");
  mail(g, "Fechamento semanal · caixa de " + money(g.cash));
}
export function advance(g: Game) {
  g.day++;
  if ((g.day - 1) % (g.brazil ? 364 : 98) === 0) {
    const rank = standings(g),
      place = rank.indexOf(team(g)) + 1;
    g.history.unshift(
      "Temporada " +
        g.season +
        " · " +
        (BR.divisions[team(g).division ?? -1] ?? "Liga") +
        ": " +
        rank[0].name +
        " · Seu clube: " +
        place +
        "º · Copa: " +
        g.clubs[g.cup[0]].name +
        (g.brazil
          ? g.brazil.cups
              .filter(
                (c) =>
                  c.name === "Estadual " + team(g).uf ||
                  c.name === "Copa de Juniores",
              )
              .map((c) => " · " + c.name + ": " + g.clubs[c.ids[0]].name)
              .join("")
          : ""),
    );
    if (g.brazil) {
      const from = team(g).division!;
      BR.promote(g);
      const to = team(g).division!;
      if (from !== to)
        mail(
          g,
          (from > to ? "Acesso à " : "Rebaixamento para ") + BR.divisions[to],
        );
      for (const j of g.academy) j.p.age++;
    }
    pay(g, (rank.length + 1 - place) * 15000, "Premiação da liga");
    g.season++;
    const previous = g.results.find(mine);
    if (previous) g.lastSeasonMatch = previous;
    g.results = [];
    for (const c of g.clubs) {
      Object.assign(c, { pts: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 });
      for (const p of c.players) {
        p.age++;
        p.goals = p.games = 0;
        if (p.age > 32) p.s = p.s.map((x) => clamp(x - 1.5));
      }
      for (let i = 0; i < c.players.length; i++)
        if (c.players[i].age >= 39 && c.players.length >= 12) {
          const old = c.players[i];
          if (c === team(g))
            mail(
              g,
              old.name + " se aposentou. Um atleta da base ocupou a vaga.",
            );
          c.players[i] = player(g, int(g, 4), 41, 18);
        }
    }
    if (g.brazil) BR.schedule(g);
    else league(g);
    mail(g, "Nova temporada! " + g.history[0]);
  }
  for (const c of g.clubs)
    for (const p of c.players) {
      p.energy = clamp(p.energy + 6);
      if (p.injury) {
        p.injury = Math.max(
          0,
          p.injury - 1 - (c === team(g) && rand(g) < g.medical * 0.14 ? 1 : 0),
        );
        if (c === team(g) && g.medical)
          pay(g, -75 * g.medical, "Tratamento médico");
      }
    }
  if (g.work && g.work.end <= g.day) {
    if (g.work.key === 0) {
      const stands = stadiumSectors(g),
        i = g.work.sector ?? 1;
      stands[i] = g.work.plan ?? { ...stands[i], count: stands[i].count + 500 };
      g.stands = stands;
      g.fac[0] = (stands.reduce((sum, v) => sum + v.count, 0) - 1000) / 500;
    } else g.fac[g.work.key]++;
    mail(g, buildings[g.work.key] + " · obra concluída.");
    g.work = null;
  }
  market(g);
  proposals(g);
  if (g.day % 7 === 4) train(g);
  if (g.day % 7 === 6) finances(g);
  const today = g.fixtures
    .filter((f) => f.day === g.day)
    .map((f) => match(g, f));
  g.fixtures = g.fixtures.filter((f) => f.day !== g.day);
  if (g.brazil) {
    BR.progress(g, today);
    const national = (f: Fixture) =>
      !f.cup &&
      !f.friendly &&
      ((f.division ?? 4) < 4 || g.clubs[f.a].group === team(g).group);
    if (today.some(national)) {
      const rounds = new Set(today.filter(national).map((m) => m.division));
      g.results = g.results.filter((m) => mine(m) || !rounds.has(m.division));
    }
    g.results.unshift(...today.filter((m) => mine(m) || national(m)));
    return today.find(mine);
  }
  g.results.unshift(...today);
  const cup = today.filter((m) => m.cup);
  if (cup.length) {
    g.cup = cup.map((m) => m.winner);
    if (cup.length > 1) scheduleCup(g, g.day + 28);
    else {
      mail(g, g.clubs[g.cup[0]].name + " venceu a copa!");
      if (g.cup[0] === 0) pay(g, 100000, "Prêmio da copa");
    }
  }
  return today.find(mine);
}
export function hire(g: Game, key: "trainer" | "coach") {
  const amount = g[key] * 20000;
  if (g[key] >= 6 || g.cash - reserved(g) - amount < -500000) return;
  pay(g, -amount, key === "trainer" ? "Preparador físico" : "Treinador");
  g[key]++;
}

type Stand = { count: number; material: number; seat: number; slope: number };
export function stadiumSectors(g: Game): Stand[] {
  return (
    g.stands?.slice() ??
    Array.from({ length: 8 }, (_, i) => ({
      count: i % 2 ? 500 + (i === 1 ? capacity(g) - 2000 : 0) : 0,
      material: 0,
      seat: 0,
      slope: 28,
    }))
  );
}
export function quote(delta: number, plan: Stand) {
  return (
    (Math.abs(delta) / 500) *
    (delta < 0
      ? 5000
      : 48000 +
        plan.material * 6000 +
        plan.seat * 4000 +
        Math.abs(plan.slope - 28) * 500)
  );
}
export function remodel(g: Game, i: number, plan: Stand) {
  const prev = stadiumSectors(g)[i];
  if (
    !prev ||
    g.work ||
    !Number.isInteger(plan.count) ||
    plan.count < 0 ||
    plan.count % 500 ||
    ![0, 1, 2].includes(plan.material) ||
    ![0, 1, 2].includes(plan.seat) ||
    !Number.isInteger(plan.slope) ||
    plan.slope < 15 ||
    plan.slope > 40
  )
    return false;
  const delta = plan.count - prev.count,
    total = capacity(g) + delta,
    price = quote(delta, plan);
  if (
    !delta ||
    total < 1000 ||
    total > 84000 ||
    g.cash - reserved(g) - price < -500000
  )
    return false;
  pay(g, -price, buildings[0]);
  g.work = { key: 0, end: g.day + 7, sector: i, plan: { ...plan } };
  return true;
}
