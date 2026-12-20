import { VERSION } from "./version";
import { divisions, states, accessLeaders } from "./brasil";
import { MatchReport } from "./MatchReport";
import { Lineup } from "./Lineup";
import { original } from "./sprites";
import { StadiumView } from "./StadiumView";
import React, { useState, useEffect } from "react";
import { art, Icon, Kit, Badge, Face, defaultKit } from "./sprites";
import * as E from "./game";
import type { Game, Fixture, Match, Player } from "./game";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauri } from "@tauri-apps/api/core";
import "./classic.css";
const { team, money, date, round, skills, overall, standings, competition } = E;
const top = [
  "Clube",
  "Jogos",
  "Jogadores",
  "Juniores",
  "Treino",
  "Patrimônio",
  "Finanças",
  "Transações",
];
const buttons = [
  "Club",
  "Matches",
  "Players",
  "Youth",
  "Training",
  "Patrimony",
  "Finances",
  "Transfers",
];
const pos = [0, 124, 240, 356, 552, 668, 784, 900];
const grade = (s: number) =>
  E.levels[Math.min(14, Math.floor(s * 0.15))].toLowerCase();
const lvl = [
  "Nenhum",
  "Ruim",
  "Fraco",
  "Razoável",
  "Bom",
  "Excelente",
  "Formidável",
];
type Edit = (fn: (g: Game) => unknown) => void;
type Props = {
  report?: { m: Match; live: boolean } | null;
  closeReport?: () => void;
  g: Game;
  edit: Edit;
  go: (n: number) => void;
  page: number;
  forward: (skip: boolean) => void;
  watch: (m: Match) => void;
  children: React.ReactNode;
  status: string;
};
type R = React.ReactNode;
function Panel({
  title,
  children,
  right = false,
  y = 19,
  h = 540,
  frame = false,
  menu,
}: {
  title: string;
  children?: R;
  right?: boolean;
  y?: number;
  h?: number;
  frame?: boolean;
  menu?: () => void;
}) {
  return (
    <div
      className={"classicPanel" + (frame ? " framed" : "")}
      style={{ left: right ? 516 : 14, top: y, height: h }}
    >
      <div className="head">
        {menu ? (
          <button className="headAction" onClick={menu}>
            {title}
          </button>
        ) : (
          title
        )}
        {menu && (
          <button title="Opções" onClick={menu}>
            <img src={art("BtnMenu.jpg")} />
          </button>
        )}
      </div>
      <div className="inside">{children}</div>
    </div>
  );
}
function Field({ n, children }: { n: string; children: R }) {
  return (
    <div className="field">
      <b>{n}</b>
      <span>{children}</span>
    </div>
  );
}
function Pager({
  n,
  set,
  count,
}: {
  n: number;
  set: (v: number) => void;
  count: number;
}) {
  return (
    <div className="pager">
      <button disabled={n <= 0} onClick={() => set(n - 1)}>
        &lt;
      </button>{" "}
      <button disabled={n + 1 >= count} onClick={() => set(n + 1)}>
        &gt;
      </button>
    </div>
  );
}
const flag = <img width="22" height="15" src={art("br.jpg")} />;
function Pick({
  items,
  index,
  on,
}: {
  items: string[];
  index: number;
  on: (n: number) => void;
}) {
  return (
    <select value={index} onChange={(e) => on(+e.target.value)}>
      {items.map((s, i) => (
        <option key={i} value={i}>
          {s}
        </option>
      ))}
    </select>
  );
}
function Bio({ p, club }: { p: Player; club: string }) {
  return (
    <div className="bio">
      <div>
        <Field n="ID">{p.id}</Field>
        <Field n="Idade">{p.age}</Field>
        <Field n="País">{flag} Brasil</Field>
        <Field n="Clube">{club}</Field>
        <Field n="Energia">{round(p.energy)}%</Field>
        <Field n="Valor">{money(E.value(p))}</Field>
        <Field n="Salário">{money(E.wage(p))}</Field>
        <Field n="Condição">
          {p.injury ? p.injury + " dias lesionado" : "Disponível"}
        </Field>
      </div>
      <Face id={p.id} />
    </div>
  );
}
function Attributes({ p }: { p: Player }) {
  return (
    <div className="attrs">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <span key={i} title={String(round(p.s[i]))}>
          {skills[i]}: <b>{grade(p.s[i])}</b>
        </span>
      ))}
    </div>
  );
}
function Roster({
  g,
  edit,
  go,
  market = false,
  initial = 0,
}: {
  g: Game;
  edit: Edit;
  go: (n: number) => void;
  market?: boolean;
  initial?: number;
}) {
  const [index, set] = useState(0),
    [chosen, choose] = useState(initial),
    [price, ask] = useState(0),
    [range, rangeSet] = useState<number[]>([]),
    [age, ageSet] = useState(45),
    [amount, max] = useState(1e7),
    [mode, view] = useState(0);
  const list = market
    ? g.offers
        .filter(
          (o) =>
            o.p.age <= age &&
            o.price <= amount &&
            o.p.s.every(
              (s, i) => s >= (range[i] || 0) && s <= (range[i + 12] ?? 100),
            ),
        )
        .map((o) => o.p)
    : team(g).players;
  const p = list.find((p) => p.id === chosen) || list[0],
    o = g.offers.find((o) => o.p === p);
  const per = mode === 1 ? 18 : 5;
  const page = Math.max(0, Math.min(index, Math.ceil(list.length / per) - 1));
  const detail = p && (
    <>
      <Bio
        p={p}
        club={
          market
            ? o?.origin
              ? g.clubs[o.origin].name
              : "Em leilão"
            : team(g).name
        }
      />
      {o && (
        <>
          <Field n="Preço inicial">{money(o.start ?? o.price)}</Field>
          <Field n="Lance atual">
            {money(o.price)} · {o.leader || "Sem lances"}
          </Field>
          <Field n="Termina em">{date(o.end)}</Field>
          <center>
            <button
              className="bevel"
              disabled={
                o.seller ||
                o.leader === "Você" ||
                g.cash - E.reserved(g) < E.minimum(o)
              }
              onClick={() =>
                edit((d) => E.bid(d, d.offers[g.offers.indexOf(o)]))
              }
            >
              {o.seller
                ? "À venda"
                : o.leader === "Você"
                  ? "Seu lance"
                  : "Ofertar " + money(E.minimum(o))}
            </button>
          </center>
        </>
      )}
      <p>
        {p.name} tem {p.age} anos. Sua melhor avaliação atual é no setor de{" "}
        {E.lanes[
          [0, 1, 2, 3].sort((a, b) => E.quality(p, b) - E.quality(p, a))[0]
        ].toLowerCase()}
        .
      </p>
      <Attributes p={p} />
      {!o && (
        <>
          <Field n="Jogos">{p.games}</Field>
          <Field n="Gols">{p.goals}</Field>
          <div className="spread">
            <button onClick={() => go(2)}>Escalação</button>
            <button onClick={() => go(17)}>Comparar jogadores</button>
            <button onClick={() => view(3)}>Vender</button>
          </div>
          {mode === 3 && (
            <div>
              Preço inicial{" "}
              <input
                type="number"
                value={price}
                onChange={(e) => ask(+e.target.value)}
              />{" "}
              <button
                className="bevel"
                disabled={
                  list.length <= 12 ||
                  price < 0 ||
                  price > 1e7 ||
                  !Number.isInteger(price) ||
                  g.cash - E.reserved(g) < price * 0.04
                }
                onClick={() => {
                  edit((d) =>
                    E.sell(d, team(d).players[list.indexOf(p)], price),
                  );
                  choose(0);
                  view(0);
                }}
              >
                Anunciar · taxa {money(price * 0.04)}
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
  return (
    <>
      {market ? (
        <Panel title="Procurar Jogador no Mercado">
          <div className="filters">
            <Field n="Nacionalidade">{flag} Brasil</Field>
            <Field n="Limite de idade">
              <input
                type="number"
                value={age}
                onChange={(e) => ageSet(+e.target.value)}
              />
            </Field>
            <Field n="Oferta máxima">
              <input
                type="number"
                value={amount}
                onChange={(e) => max(+e.target.value)}
              />
            </Field>
            <center>Valores mínimos e máximos</center>
            <div className="filtergrid">
              {skills.map((s, i) => (
                <div key={s}>
                  {s}
                  {[0, 12].map((k, j) => (
                    <Pick
                      key={k}
                      items={[j ? "- Máximo -" : "- Mínimo -", ...E.levels]}
                      index={
                        range[i + k] === undefined
                          ? 0
                          : Math.floor((range[i + k] || 0) * 0.15) + 1
                      }
                      on={(v) => {
                        const a = range.slice();
                        if (!v) delete a[i + k];
                        else
                          a[i + k] = j
                            ? Math.min(99.99, v / 0.15 - 0.001)
                            : Math.ceil((v - 1) / 0.15);
                        rangeSet(a);
                        set(0);
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="spread">
              <button
                className="bevel"
                onClick={() => {
                  rangeSet([]);
                  ageSet(45);
                  max(1e7);
                  set(0);
                  choose(0);
                }}
              >
                Limpar
              </button>
              <button onClick={() => go(11)}>Transações</button>
              <button
                className="bevel"
                onClick={() => {
                  set(0);
                  choose(list[0]?.id || 0);
                }}
              >
                Procurar
              </button>
            </div>
          </div>
        </Panel>
      ) : (
        <Panel title={p?.name || "Jogador"} right frame menu={() => go(2)}>
          {detail}
        </Panel>
      )}
      <Panel
        title={
          market
            ? "Mercado de Transferências"
            : "Jogadores (" + list.length + ")"
        }
        right={market}
        frame={!market}
        menu={market ? undefined : () => go(17)}
      >
        {!list.length && <p>Sem resultados na busca.</p>}
        {list.slice(page * per, page * per + per).map((q) => (
          <button
            key={q.id}
            className={
              "playerline " +
              (market ? "auction " : "") +
              (mode === 1 ? "compact" : "")
            }
            onClick={() => choose(q.id)}
          >
            {!market && mode !== 1 && <Face id={q.id} size={86} />}
            <div>
              <b>
                {flag} {q.name}, {q.age} anos
              </b>
              {mode !== 1 && (
                <>
                  <div>
                    {market
                      ? "Valor " +
                        money(E.value(q)) +
                        " · Lance " +
                        money(g.offers.find((o) => o.p === q)!.price)
                      : "Energia " +
                        round(q.energy) +
                        "% · " +
                        q.games +
                        " jogos · " +
                        q.goals +
                        " gols" +
                        (q.injury ? " · lesionado" : "")}
                  </div>
                  <div className="mini">
                    {[0, 4, 8, 1, 6, 5, 2, 10, 7, 3, 11, 9].map((i) => (
                      <span key={i}>
                        {skills[i]}: {grade(q.s[i])}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </button>
        ))}
        <div className="spread">
          {!market && (
            <>
              <button onClick={() => view(0)}>Visão Geral</button>
              <button
                onClick={() => {
                  view(1);
                  set(0);
                }}
              >
                Ver Nomes
              </button>
              <button onClick={() => go(17)}>Comparar</button>
            </>
          )}
          <Pager n={page} set={set} count={Math.ceil(list.length / per)} />
        </div>
      </Panel>
      {market && chosen !== 0 && o && (
        <div className="auctionpop">
          <div className="windows">
            Detalhes do Jogador<button onClick={() => choose(0)}>×</button>
          </div>
          <div className="head">{p.name}</div>
          {detail}
          <button className="bevel" onClick={() => choose(0)}>
            Fechar
          </button>
        </div>
      )}
    </>
  );
}
function Train({ g, edit }: { g: Game; edit: Edit }) {
  const staff = (k: "trainer" | "coach", n: string) => (
    <>
      <Field n={n}>
        {flag} {k === "trainer" ? "Roberto Silva" : "Rodrigo Santos"}
      </Field>
      <Field n="Qualidade">{lvl[g[k]]}</Field>
      <Field n="Salário">{money(g[k] * 1500)}</Field>
      <button
        className="staff"
        disabled={g[k] >= 6 || g.cash - E.reserved(g) - g[k] * 20000 < -500000}
        onClick={() => edit((d) => E.hire(d, k))}
      >
        Trocar {n.toLowerCase()}
        <br />
        {g[k] < 6 ? money(g[k] * 20000) : "Máximo"}
      </button>
    </>
  );
  const fields = (
    key: "focus" | "target" | "physical" | "intensity" | "medical",
    n: string,
    items: string[],
    offset = 0,
  ) => (
    <Field n={n}>
      <Pick
        items={items}
        index={g[key] + offset}
        on={(i) => edit((d) => (d[key] = i - offset))}
      />
    </Field>
  );
  const players = team(g).players;
  return (
    <div className="training">
      <Panel title="Treino Técnico" h={176}>
        {fields("focus", "Tipo de treino", skills.slice(4), -4)}
        {fields("target", "Setor", E.lanes)}
        {staff("coach", "Treinador")}
      </Panel>
      <Panel title="Treino Físico" y={195} h={200}>
        {fields(
          "physical",
          "Tipo de treino",
          ["Geral", ...skills.slice(0, 4)],
          1,
        )}
        {fields("intensity", "Intensidade", [
          "Muito baixa",
          "Baixa",
          "Média",
          "Alta",
          "Muito alta",
        ])}
        {staff("trainer", "Preparador Físico")}
      </Panel>
      <Panel title="Departamento Médico" y={405} h={160}>
        {fields("medical", "Qualidade de tratamento", [
          "Nenhuma",
          "Baixa",
          "Normal",
          "Alta",
          "Máxima",
        ])}
        <Field n="Gasto diário">
          {money(players.filter((p) => p.injury).length * g.medical * 75)}
        </Field>
        <Field n="Lesionados atualmente">
          {players.filter((p) => p.injury).length} jogador(es)
        </Field>
      </Panel>
      <Panel title="Último Treino" right>
        <Field n="Tipo do treino técnico">{skills[g.focus]}</Field>
        <Field n="Treino físico">{skills[g.physical] || "Geral"}</Field>
        <Field n="Valor Total">
          {money(players.reduce((v, p) => v + E.value(p), 0))}
        </Field>
        <br />
        {skills.map((s, i) => (
          <Field n={s} key={s}>
            <em>
              + {players.reduce((v, p) => v + (p.last[i] || 0), 0).toFixed(1)}
            </em>
          </Field>
        ))}
        <p>Atualização às quintas. Alterações salvas automaticamente.</p>
      </Panel>
    </div>
  );
}
function Finance({ g }: { g: Game }) {
  return (
    <>
      {[0, 1].map((n) => {
        const week = E.week(g) - n,
          rows = g.ledger.filter((x) => Math.ceil(x.day / 7) === week);
        const sum = (sign: number, re?: RegExp) =>
          rows
            .filter((x) => x.amount * sign > 0 && (!re || re.test(x.title)))
            .reduce((v, x) => v + x.amount, 0);
        const income = sum(1),
          out = sum(-1),
          gate = sum(1, /Bilhet/),
          shops = sum(1, /Lojas/),
          sponsor = sum(1, /Patroc/),
          wages = sum(-1, /Folha/),
          dept = sum(-1, /Tratamento/);
        return (
          <Panel
            key={n}
            title={n ? "Balanço da Semana Anterior" : "Balanço Semanal"}
            right={!!n}
          >
            <div className="financial">
              <h4>
                Dinheiro em caixa　
                {money(
                  g.cash -
                    g.ledger
                      .filter((x) => Math.ceil(x.day / 7) > week)
                      .reduce((a, b) => a + b.amount, 0),
                )}
              </h4>
              <h4>Receita</h4>
              {[
                "Público",
                "Patrimônio",
                "Outros",
                "Patrocinadores",
                "Sub-total",
              ].map((s, i) => (
                <Field n={s} key={i}>
                  <em>
                    {money(
                      [
                        gate,
                        shops,
                        income - gate - shops - sponsor,
                        sponsor,
                        income,
                      ][i],
                    )}
                  </em>
                </Field>
              ))}
              <h4>Despesa</h4>
              {[
                "Estádio",
                "Folha e manutenção",
                "Departamento médico",
                "Outros",
                "Sub-total",
              ].map((s, i) => (
                <Field n={s} key={i}>
                  <i>
                    {money(
                      -[
                        sum(-1, /Estádio/),
                        wages,
                        dept,
                        out - wages - dept - sum(-1, /Estádio/),
                        out,
                      ][i],
                    )}
                  </i>
                </Field>
              ))}
              <h4>Balanço</h4>
              <Field n="Receita">{money(income)}</Field>
              <Field n="Despesa">{money(-out)}</Field>
              <Field n="Variação total">{money(income + out)}</Field>
            </div>
          </Panel>
        );
      })}
    </>
  );
}
function Schedule({
  selectMatch,
  g,
  go,
  watch,
}: {
  selectMatch: (f: Fixture) => void;
  g: Game;
  go: Props["go"];
  watch: Props["watch"];
}) {
  const [a, A] = useState(0),
    [b, B] = useState(0);
  return (
    <>
      {[g.results.filter(E.mine), E.upcoming(g)].map((list, k) => {
        const n = k ? b : a;
        return (
          <Panel
            key={k}
            title={k ? "Próximos Jogos" : "Jogos Anteriores"}
            right={!!k}
          >
            <div className="fixturelist">
              {Array.from({ length: 10 }, (_, i) => {
                const f: Fixture | undefined = list[i + n * 10];
                return (
                  <div key={i}>
                    <div className="spread">
                      {f && (
                        <>
                          <span>{date(f.day)}</span>
                          <button onClick={() => go(f.cup ? 16 : 9)}>
                            {competition(f)}
                          </button>
                          <span>
                            {f.friendly
                              ? ""
                              : f.cup
                                ? f.tournament === "Copa de Juniores"
                                  ? "Sub-20 · Auto"
                                  : f.round
                                    ? "Fase " + f.round
                                    : "Copa"
                                : "Rodada " +
                                  (f.round ??
                                    ((Math.ceil(f.day / 7) - 1) % 14) + 1) +
                                  " "}
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      disabled={!f}
                      className="fixture"
                      title={
                        f
                          ? k
                            ? f.tournament === "Copa de Juniores"
                              ? "Ver juniores · escalação automática"
                              : "Escalar equipe"
                            : "Abrir relatório da partida"
                          : undefined
                      }
                      onClick={() =>
                        k && f ? selectMatch(f) : watch(f as Match)
                      }
                    >
                      {f && (
                        <>
                          <span>
                            {(f as Match).clubNames?.[0] ?? g.clubs[f.a].name}
                          </span>
                          <b>{k ? "×" : (f as Match).score.join(" - ")}</b>
                          <span>
                            {(f as Match).clubNames?.[1] ?? g.clubs[f.b].name}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
            <Pager n={n} set={k ? B : A} count={Math.ceil(list.length / 10)} />
            {k === 0 && (
              <button
                title="Estatísticas da liga"
                style={{ float: "right" }}
                onClick={() => go(13)}
              >
                <img src={art("StatsOn.jpg")} />
              </button>
            )}
            {k === 1 && (
              <center>
                {g.brazil && (
                  <button onClick={() => go(16)}>Copas e estaduais · </button>
                )}
                <button onClick={() => go(2)}>Escalar</button>　
                <button
                  disabled={
                    (g.day - 1) % 7 >= 2 ||
                    g.fixtures.some((f) => f.day === (E.week(g) - 1) * 7 + 3)
                  }
                  onClick={() => go(20)}
                >
                  Amistoso rápido
                </button>
              </center>
            )}
          </Panel>
        );
      })}
    </>
  );
}
function Cups({
  g,
  watch,
  go,
}: {
  g: Game;
  watch: Props["watch"];
  go: Props["go"];
}) {
  const b = g.brazil!;
  const [name, pick] = useState("Estadual " + team(g).uf);
  const cup = b.cups.find((c) => c.name === name)!;
  const [page, set] = useState(0);
  const games = [
    ...b.scores.filter((m) => m.tournament === name),
    ...g.fixtures.filter((m) => m.tournament === name),
  ];
  games.sort((a, b) => Number(E.mine(b)) - Number(E.mine(a)) || b.day - a.day);
  const n = Math.min(page, Math.max(0, Math.ceil(games.length / 10) - 1));
  return (
    <>
      <Panel title="Copas e estaduais">
        <div className="brNav">
          <select
            aria-label="Competição"
            value={name}
            onChange={(e) => {
              pick(e.target.value);
              set(0);
            }}
          >
            {b.cups
              .slice()
              .reverse()
              .map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
          </select>
          <button onClick={() => go(9)}>Ver ligas</button>
        </div>
        <h3>
          {cup.ids.length === 1
            ? "Campeão · " + g.clubs[cup.ids[0]].name
            : cup.ids.length + " clubes · " + date(cup.day)}
        </h3>
        {games.slice(n * 10, n * 10 + 10).map((m) => {
          const full = g.results.find(
            (x) => x.day === m.day && x.a === m.a && x.b === m.b,
          );
          return (
            <div className="brGame" key={m.day + "-" + m.a}>
              <small>
                {date(m.day)} · Fase {m.round}{" "}
                {"pens" in m && m.pens
                  ? " · Pênaltis " + m.pens.join(" × ")
                  : ""}
              </small>
              <button
                className={"fixture " + (E.mine(m) ? "me" : "")}
                disabled={!full && !E.mine(m)}
                onClick={() => (full ? watch(full) : go(1))}
              >
                <span>{g.clubs[m.a].name}</span>
                <b>{"score" in m ? m.score.join(" - ") : "×"}</b>
                <span>{g.clubs[m.b].name}</span>
              </button>
            </div>
          );
        })}
        <Pager n={n} set={set} count={Math.ceil(games.length / 10)} />
      </Panel>
      <Panel right title="Temporada · Brasil">
        <h3>
          {states[team(g).uf!]} · {divisions[team(g).division!]}
        </h3>
        {b.cups
          .filter(
            (c) =>
              !c.name.startsWith("Estadual") ||
              c.name.endsWith(" " + team(g).uf),
          )
          .map((c) => (
            <button
              key={c.name}
              className="brCup"
              onClick={() => {
                pick(c.name);
                set(0);
              }}
            >
              {c.name} ·{" "}
              {c.ids.length === 1
                ? g.clubs[c.ids[0]].name
                : c.ids.includes(0)
                  ? "Em disputa"
                  : "Eliminado"}
            </button>
          ))}
        <p>Semanas 1–6 · Estaduais aos domingos</p>
        <p>Semanas 7–44 · Brasileiro aos domingos</p>
        <p>
          Quartas a cada três semanas · Copa do Brasil a partir da semana 7 e
          juniores a partir da 8.
        </p>
        <p>
          As primeiras fases têm folgas por sorteio. Seu jogo aparece no topo
          quando o confronto é definido.
        </p>
        <p>
          Na base, a comissão escala automaticamente os atletas até 20 anos e
          completa as vagas com jovens locais.
        </p>
        <h3>Histórico</h3>
        {g.history.map((h) => (
          <p key={h}>{h}</p>
        ))}
      </Panel>
    </>
  );
}
function League({
  g,
  go,
  watch,
}: {
  g: Game;
  go: Props["go"];
  watch: Props["watch"];
}) {
  const [selected, inspect] = useState<E.Club>(),
    [athlete, details] = useState<Player>();
  const [division, choose] = useState(team(g).division ?? 0),
    [group, groupBy] = useState(team(g).group ?? 0);
  const leaders = division === 4 && group === -1;
  const table = leaders
    ? accessLeaders(g)
    : g.brazil
      ? standings(g, division, group)
      : standings(g);
  const relevant = (m: Fixture) =>
    !leaders && !m.cup && !m.friendly && table.includes(g.clubs[m.a]);
  const results = g.results.filter(relevant),
    future = g.fixtures.filter(relevant).sort((a, b) => a.day - b.day);
  const best = table
    .flatMap((c) => c.players.map((p) => ({ p, c })))
    .sort((a, b) => b.p.goals - a.p.goals);
  return (
    <>
      <Panel
        title={
          g.brazil
            ? "Classificação · " + divisions[division]
            : "Classificação - Série C.4"
        }
        h={370}
        frame
      >
        {g.brazil && (
          <div className="brNav">
            <select
              aria-label="Divisão"
              value={division}
              onChange={(e) => choose(+e.target.value)}
            >
              {divisions.map((d, i) => (
                <option key={d} value={i}>
                  {d}
                </option>
              ))}
            </select>
            {division === 4 && (
              <select
                aria-label="Grupo"
                value={group}
                onChange={(e) => groupBy(+e.target.value)}
              >
                <option value={-1}>Líderes · 4 sobem</option>
                {Array.from({ length: 127 }, (_, i) => (
                  <option key={i} value={i}>
                    Grupo {i + 1}
                  </option>
                ))}
              </select>
            )}
            <button onClick={() => go(16)}>Copas e estaduais</button>
          </div>
        )}
        <table>
          <thead>
            <tr>
              {["Time", "PG", "J", "V", "E", "D", "GP", "GC", "SG"].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((c, i) => (
              <tr key={i} className={c === team(g) ? "me" : ""}>
                <td>
                  <button
                    onClick={() => {
                      inspect(c);
                      details(c.players[0]);
                    }}
                  >
                    {i + 1}. {c.name}
                  </button>
                </td>
                {[
                  c.pts,
                  c.w + c.d + c.l,
                  c.w,
                  c.d,
                  c.l,
                  c.gf,
                  c.ga,
                  c.gf - c.ga,
                ].map((n, j) => (
                  <td key={j}>{n}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <Panel title="Artilheiros" y={395} h={170} menu={() => go(13)}>
        {best.slice(0, 7).map(({ p, c }) => (
          <div key={p.id} className="three">
            <span>{p.goals}</span>
            <button
              onClick={() => {
                inspect(c);
                details(p);
              }}
            >
              {p.name}
            </button>
            {c.name}
          </div>
        ))}
      </Panel>
      {[results.slice(0, 4), future.slice(0, 4)].map((list, k) => (
        <Panel
          key={k}
          title={k ? "Próxima Rodada" : "Última Rodada"}
          right
          y={k ? 181 : 17}
          h={155}
          menu={() => go(1)}
        >
          {list.map((f) => (
            <button
              className="fixture"
              key={f.a}
              onClick={() => (!k ? watch(f as Match) : go(1))}
            >
              <span>{g.clubs[f.a].name}</span>
              <b>{k ? "×" : (f as Match).score.join(" - ")}</b>
              <span>{g.clubs[f.b].name}</span>
            </button>
          ))}
        </Panel>
      ))}
      <Panel
        title="Destaques da Rodada"
        right
        y={343}
        h={220}
        menu={() => go(13)}
      >
        {results
          .slice(0, 4)
          .flatMap((m) =>
            m.ratings.flatMap((side, i) =>
              side.map((p) => ({ ...p, c: g.clubs[i ? m.b : m.a].name })),
            ),
          )
          .sort((a, b) => b.n - a.n)
          .slice(0, 10)
          .map((p, i) => (
            <div key={i} className="three">
              <span>{p.n}</span>
              <b>{p.name}</b>
              {p.c}
            </div>
          ))}
        <button onClick={() => go(16)}>
          {g.brazil ? "Copas e estaduais" : "Copa das Estrelas"}
        </button>
      </Panel>
      {selected && athlete && (
        <div className="directory">
          <div className="windows">
            {selected.name}{" "}
            {selected.level && " · Nível " + selected.level + "/5"}
            <button onClick={() => inspect(undefined)}>×</button>
          </div>
          <div className="playersList">
            {selected.players.map((p) => (
              <button key={p.id} onClick={() => details(p)}>
                {p.name}
              </button>
            ))}
          </div>
          <div>
            <h2>{athlete.name}</h2>
            <Bio p={athlete} club={selected.name} />
            <Attributes p={athlete} />
            <p>
              {athlete.games} jogos · {athlete.goals} gols
            </p>
            <button className="bevel" onClick={() => inspect(undefined)}>
              Voltar à liga
            </button>
          </div>
        </div>
      )}
    </>
  );
}
function Stats({ g, close }: { g: Game; close: () => void }) {
  const [i, pick] = useState(0);
  const stats = [
    "Melhores jogadores da rodada",
    "Jogadores mais valiosos",
    "Maiores artilheiros",
    "Melhores goleiros",
    "Melhores defensores",
    "Melhores meias",
    "Melhores atacantes",
  ];
  const list =
    i === 0
      ? g.results
          .filter((f) => !f.friendly && !f.cup)
          .slice(0, 4)
          .flatMap((m) =>
            m.ratings.flatMap((a, j) =>
              a.map((p) => ({
                name: p.name,
                club: g.clubs[j ? m.b : m.a].name,
                value: p.n,
              })),
            ),
          )
      : g.clubs.flatMap((c) =>
          c.players.map((p) => ({
            name: p.name,
            club: c.name,
            value:
              i === 1 ? E.value(p) : i === 2 ? p.goals : E.quality(p, i - 3),
          })),
        );
  return (
    <div className="statsPage">
      <button className="close" onClick={close}>
        ×
      </button>
      <h2>Estatísticas</h2>
      <div>
        {stats.map((x, j) => (
          <button className="fixture" key={j} onClick={() => pick(j)}>
            {x}
          </button>
        ))}
      </div>
      <article>
        <h2>{stats[i]}</h2>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Desempenho</th>
              <th>Jogador</th>
              <th>Equipe</th>
            </tr>
          </thead>
          <tbody>
            {list
              .sort((a, b) => b.value - a.value)
              .slice(0, 20)
              .map((x, k) => (
                <tr key={k}>
                  <td>{k + 1}</td>
                  <td>{i === 1 ? money(x.value) : x.value}</td>
                  <td>{x.name}</td>
                  <td>{x.club}</td>
                </tr>
              ))}
          </tbody>
        </table>
        {!list.length && <p>A primeira rodada ainda não aconteceu.</p>}
      </article>
    </div>
  );
}
function Works({ g, edit, go }: { g: Game; edit: Edit; go: Props["go"] }) {
  return (
    <>
      {[1, 2, 0, 5, 3, 4, 6].map((i, k) => (
        <Panel
          key={i}
          title={
            [
              "Estádio",
              "Alojamento de Juniores",
              "Centro de Treinamento",
              "Academia",
              "Lojas",
              "Clube Social",
              "Marketing",
            ][i]
          }
          menu={() => go(i === 0 ? 15 : 30 + i)}
          y={19 + (k % 3) * 142 + (k === 6 ? 426 : 0)}
          h={i === 0 ? 250 : 135}
          right={k >= 3}
        >
          <div className="works">
            <div>
              <Field n={i === 0 ? "Capacidade total" : "Qualidade"}>
                {i === 0 ? E.capacity(g) : lvl[g.fac[i]]}
              </Field>
              <Field n="Manutenção">{money(g.fac[i] * 650)}</Field>
              {i === 1 && <Field n="Capacidade">{E.beds(g)} jogadores</Field>}
              {i >= 4 && <Field n="Sócios">{g.fans}</Field>}
              {i === 0 && (
                <>
                  <Field n="Bilheteria">{money(12)} / pessoa</Field>
                  <button onClick={() => go(15)}>Ver estádio</button>
                </>
              )}
            </div>
            <button
              className="fixture"
              onClick={() => go(i === 0 ? 15 : 30 + i)}
            >
              <img src={art("reforma.jpg")} />
              {i === 6 ? "Alterar" : "Reformar"}
            </button>
          </div>
          {g.work?.key === i && (
            <center>Em reforma até {date(g.work.end)}</center>
          )}
        </Panel>
      ))}
    </>
  );
}
function Club({
  watch,
  g,
  go,
  openMail,
}: {
  watch: Props["watch"];
  openMail: (i: number) => void;
  g: Game;
  go: Props["go"];
}) {
  const c = team(g),
    last = g.results.find(E.mine) ?? g.lastSeasonMatch;
  return (
    <>
      <Panel title={c.name} menu={() => go(21)} h={311}>
        <div className="clubFields">
          <Field n="Divisão">
            <button onClick={() => go(9)}>
              {divisions[c.division ?? -1] ?? "Série C.4"}
            </button>
          </Field>
          <Field n="Colocação">
            <button onClick={() => go(9)}>
              {standings(g).indexOf(c) + 1}º lugar
            </button>
          </Field>
          <Field n="País">{flag} Brasil</Field>
          <Field n="Região">
            {g.brazil ? (
              <button title="Estaduais e copas" onClick={() => go(16)}>
                {g.region} · {c.uf}
              </button>
            ) : (
              g.region || "Brasil"
            )}
          </Field>
          <Field n="Estádio">
            <button onClick={() => go(15)}>
              {g.stadium || "Monumental de " + c.name}
            </button>
          </Field>
          <Field n="Torcida">
            <button onClick={() => go(8)}>
              {g.fans.toLocaleString("pt-BR")} torcedores
            </button>
          </Field>
          <Field n="Elenco">
            <button onClick={() => go(3)}>{c.players.length} jogadores</button>
          </Field>
          <Field n="Último jogo">
            <button onClick={() => (last ? watch(last) : go(1))}>
              {last
                ? (last.clubNames?.[0] ?? g.clubs[last.a].name) +
                  " " +
                  last.score.join(" × ") +
                  " " +
                  (last.clubNames?.[1] ?? g.clubs[last.b].name)
                : "-"}
            </button>
          </Field>
          <Field n="Dirigente">
            <button onClick={() => go(21)}>{g.owner || "Editar perfil"}</button>
          </Field>
          <Field n="Caixa">
            <button onClick={() => go(8)}>{money(g.cash)}</button>
          </Field>
          <Field n="Correio">
            <button onClick={() => go(12)}>{g.mail.length} mensagens</button>
          </Field>
        </div>
      </Panel>
      <button
        className="badgePic"
        title="Editar escudo e clube"
        onClick={() => go(21)}
      >
        {g.crest ? (
          <Badge name={c.name} crest={g.crest} />
        ) : (
          <div className="noCrest">Sem escudo</div>
        )}
        <span>{g.crest ? "Editar escudo" : "Criar escudo"}</span>
      </button>
      <button
        className="kitPic"
        title="Personalizar uniforme"
        onClick={() => go(14)}
      >
        <Kit type={g.kit} colors={g.colors} />
        <span>Editar uniforme</span>
      </button>
      <button className="announceLink" onClick={() => go(12)}>
        Comunicado
      </button>
      <button className="cupLink" onClick={() => go(16)}>
        Sala de Troféus
      </button>
      <Panel title="Notícias do clube" y={340} h={219} frame>
        <div className="news">
          {g.mail.map((x, i) => (
            <button className="newsItem" key={i} onClick={() => openMail(i)}>
              {x}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title="Comunicado" y={340} h={219} frame right>
        <div className="announce">
          <button onClick={() => go(12)}>Editar comunicado</button>
          <br />
          :::::::::::::::::::::::::::: {c.name.toUpperCase()}{" "}
          ::::::::::::::::::::::::::::<p>{g.announcement}</p>
        </div>
      </Panel>
    </>
  );
}
export function Classic({
  report,
  closeReport,
  g,
  edit,
  go,
  page,
  forward,
  watch,
  children,
  status,
}: Props) {
  const [scale, resize] = useState(1),
    [hover, setHover] = useState(""),
    [memo, write] = useState(g.announcement || ""),
    [message, read] = useState(0);
  const [matchDay, setMatchDay] = useState(0);
  const [finalRequest, requestFinal] = useState(0);
  useEffect(() => {
    if (!report) requestFinal(0);
  }, [report]);
  const [listing, focusListing] = useState(0);
  const [back, remember] = useState<number[]>([]);
  const nav = (n: number) => {
    if (report) closeReport?.();
    if (n === 20) {
      edit(E.friendly);
      return;
    }
    if (n === 2) setMatchDay(0);
    if (n === 6) focusListing(0);
    if (n !== page) {
      remember((v) => [page, ...v].slice(0, 20));
      go(n);
    }
  };
  function prev() {
    if (report) {
      closeReport?.();
      return;
    }
    go(back[0] || 0);
    remember((v) => v.slice(1));
  }
  useEffect(() => {
    const fit = () => resize(Math.min(innerWidth / 1032, innerHeight / 724, 1));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (
        document.querySelector(".shade") ||
        ["INPUT", "SELECT", "TEXTAREA"].includes(
          (e.target as HTMLElement)?.tagName,
        )
      )
        return;
      if (/^F[1-8]$/.test(e.key)) {
        e.preventDefault();
        nav([0, 1, 3, 5, 4, 7, 8, 11][Number(e.key.slice(1)) - 1]);
      }
      if (e.key === "Escape") prev();
      if (e.ctrlKey && e.key === "m") nav(6);
      if (e.ctrlKey && e.key === "b") nav(12);
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  const c = team(g),
    next = E.upcoming(g)[0];
  const senior = E.upcoming(g).filter(
    (f) => f.tournament !== "Copa de Juniores",
  );
  const professional = senior.find((f) => f.day === matchDay) ?? senior[0];
  const lastPlayed = g.results.find(E.mine) ?? g.lastSeasonMatch;
  const transfers = g.ledger.filter((t) => /^(Venda|Compra) ·/.test(t.title));
  const clubNav = [0, 1, 3, 5, 4, 7, 8, 11];
  const kit = g.colors || defaultKit;
  const work = page === 15 ? 0 : page - 30;
  const icon = (key: string, title: string, click: () => void) => (
    <button
      key={key}
      className="ico"
      title={title}
      onMouseEnter={() => setHover(key)}
      onMouseLeave={() => setHover("")}
      onClick={click}
    >
      <Icon name={key + (hover === key ? "Over" : "")} />
    </button>
  );
  return (
    <div
      className="classic"
      style={{
        width: 1024,
        height: "calc(100vh / " + scale + ")",
        transform: "translate(-50%,-50%) scale(" + scale + ")",
      }}
    >
      <div className="topbar">
        {top.map((t, i) => (
          <button
            key={t}
            style={{
              left: pos[i],
              width: i === 0 || i === 7 ? 125 : 115,
              backgroundImage:
                "url(" +
                art("Btn" + buttons[i] + (hover === t ? "Over" : "")) +
                ")",
            }}
            onMouseEnter={() => setHover(t)}
            onMouseLeave={() => setHover("")}
            onClick={() => nav(clubNav[i])}
          >
            {t}
          </button>
        ))}
        {icon("LogoTop", "Clube", () => nav(0))}
        {icon("BtnBack", "Voltar", prev)}
        <div>{c.name}</div>
        {report ? (
          <div className="clock">
            <button
              className="toReport"
              onClick={() => requestFinal((n) => n + 1)}
            >
              Ver relatório
            </button>
            <button className="fromReport" onClick={closeReport}>
              Fechar relatório
            </button>
          </div>
        ) : (
          <div className="clock">
            {lastPlayed && (
              <button className="lastReport" onClick={() => watch(lastPlayed)}>
                Último relatório
              </button>
            )}
            <button onClick={() => forward(false)} title="Avançar um dia">
              {E.days[(g.day - 1) % 7]} · {date(g.day)} +1
            </button>
            　
            <button
              onClick={() => forward(true)}
              title={
                next
                  ? competition(next) + " · " + date(next.day)
                  : "Nova temporada"
              }
            >
              Próximo jogo ▶
            </button>
          </div>
        )}
      </div>
      <div className="stage" key={page}>
        {report ? (
          <MatchReport
            g={g}
            m={report.m}
            live={report.live}
            close={closeReport}
            forceFinal={finalRequest}
          />
        ) : (
          <>
            {page === 0 && (
              <Club
                watch={watch}
                g={g}
                go={nav}
                openMail={(i) => {
                  read(i);
                  nav(12);
                }}
              />
            )}
            {page === 21 && (
              <Identity g={g} edit={edit} close={prev} go={nav} />
            )}
            {page === 1 && (
              <Schedule
                selectMatch={(f) => {
                  if (f.tournament === "Copa de Juniores") {
                    nav(5);
                    return;
                  }
                  nav(2);
                  setMatchDay(f.day);
                }}
                g={g}
                go={nav}
                watch={watch}
              />
            )}
            {(page === 3 || page === 6) && (
              <Roster
                initial={page === 6 ? listing : 0}
                g={g}
                edit={edit}
                go={nav}
                market={page === 6}
              />
            )}
            {page === 2 && (
              <Lineup
                key={g.season + "-" + professional?.day}
                g={g}
                fixture={professional}
                edit={edit}
              />
            )}
            {page === 4 && <Train g={g} edit={edit} />}
            {page === 7 && <Works g={g} edit={edit} go={nav} />}
            {page === 8 && <Finance g={g} />}
            {page === 9 && <League g={g} go={nav} watch={watch} />}
            {page === 11 && (
              <>
                <Panel title="Transações em curso">
                  {["Vendendo", "Comprando", "Ofertas aumentadas"].map(
                    (n, i) => (
                      <div className="transaction" key={n}>
                        {n}
                        {g.offers
                          .filter(
                            (o) =>
                              [
                                o.seller,
                                o.leader === "Você",
                                !o.seller && o.leader && o.leader !== "Você",
                              ][i],
                          )
                          .map((o) => (
                            <button
                              key={o.p.id}
                              onClick={() => {
                                nav(6);
                                focusListing(o.p.id);
                              }}
                              className="spread"
                            >
                              {o.p.name}
                              <b>{money(o.price)}</b>
                              {date(o.end)}
                            </button>
                          ))}
                      </div>
                    ),
                  )}
                </Panel>
                <Panel title="Histórico de Transações" right>
                  <button style={{ float: "right" }} onClick={() => nav(6)}>
                    Ver Mercado
                  </button>
                  {["Vendidos", "Comprados"].map((s, i) => (
                    <Field key={s} n={"Jogadores " + s}>
                      {
                        transfers.filter((t) =>
                          i ? t.amount < 0 : t.amount > 0,
                        ).length
                      }
                    </Field>
                  ))}
                  <Field n="Diferença">
                    {money(transfers.reduce((v, t) => v + t.amount, 0))}
                  </Field>
                  {transfers.map((t, i) => (
                    <div className="spread" key={i}>
                      {date(t.day)}
                      <b>{t.title}</b>
                      {money(t.amount)}
                    </div>
                  ))}
                </Panel>
              </>
            )}
            {page === 12 && (
              <>
                <Panel title="Correio">
                  <b>Mensagens do clube</b>
                  {g.mail.map((s, i) => (
                    <button className="mail" key={i} onClick={() => read(i)}>
                      {s}
                    </button>
                  ))}
                </Panel>
                <Panel right title="Mensagem">
                  <Field n="De">Diretoria</Field>
                  <Field n="Para">{c.name}</Field>
                  <p>{g.mail[message]}</p>
                  <h3>Comunicado do clube</h3>
                  <textarea
                    maxLength={650}
                    value={memo}
                    onChange={(e) => write(e.target.value)}
                  />
                  <center>
                    <button
                      className="bevel"
                      onClick={() => {
                        edit((d) => (d.announcement = memo));
                        nav(0);
                      }}
                    >
                      Publicar no clube
                    </button>
                  </center>
                </Panel>
              </>
            )}
            {page === 13 && <Stats g={g} close={prev} />}
            {page === 14 && (
              <div className="windowsBox">
                <div className="windows">
                  Opções<button onClick={prev}>×</button>
                </div>
                <button onClick={() => nav(10)}>Carreira</button>　
                <button onClick={() => nav(21)}>Editar escudo e clube</button>
                <hr />
                <h2>Uniforme</h2>
                <div style={{ float: "right", marginRight: 60 }}>
                  <Kit colors={kit} type={g.kit} />
                </div>
                <Field n="Tipo de uniforme">
                  <button
                    onClick={() =>
                      edit((d) => (d.kit = (((d.kit || 21) + 23) % 25) + 1))
                    }
                  >
                    &lt;
                  </button>
                  　{g.kit || 21}　
                  <button
                    onClick={() =>
                      edit((d) => (d.kit = ((d.kit || 21) % 25) + 1))
                    }
                  >
                    &gt;
                  </button>
                </Field>
                {["Camisa cor 1", "Camisa cor 2", "Calção", "Meias"].map(
                  (s, i) => (
                    <Field n={s} key={s}>
                      <input
                        type="color"
                        value={kit[i]}
                        onChange={(e) =>
                          edit((d) => {
                            d.colors = [...kit];
                            d.colors[i] = e.target.value;
                          })
                        }
                      />{" "}
                      {kit[i]}
                    </Field>
                  ),
                )}
                <br />
                <center>
                  <button className="bevel" onClick={prev}>
                    Aplicar
                  </button>
                </center>
              </div>
            )}
            {page === 16 && g.brazil && <Cups g={g} go={nav} watch={watch} />}
            {page === 16 && !g.brazil && (
              <>
                <Panel title="Copa das Estrelas">
                  <h3>
                    {g.cup.length === 1
                      ? "Campeão · " + g.clubs[g.cup[0]].name
                      : "Fase final"}
                  </h3>
                  {[...g.fixtures, ...g.results]
                    .filter((f) => f.cup)
                    .map((f, i) => (
                      <button
                        key={i}
                        className="fixture"
                        onClick={() =>
                          "score" in f ? watch(f as Match) : nav(1)
                        }
                      >
                        <span>{g.clubs[f.a].name}</span>
                        <b>
                          {"score" in f ? (f as Match).score.join(" - ") : "×"}
                        </b>
                        <span>{g.clubs[f.b].name}</span>
                      </button>
                    ))}
                </Panel>
                <Panel title="Sala de Troféus" right>
                  {g.history.length
                    ? g.history.map((h) => <p key={h}>{h}</p>)
                    : "Complete a primeira temporada para registrar os campeões."}
                  <p>
                    <button onClick={() => nav(9)}>
                      Classificação da liga
                    </button>
                  </p>
                </Panel>
              </>
            )}
            {page === 18 && (
              <Panel title="Manual do jogo" frame>
                <h3>Carreira offline</h3>
                <p>
                  Avance um dia pelo botão da data ou vá direto ao próximo jogo.
                  Clique em Jogos e em uma partida futura para escalar o time.
                  Clique no placar para rever os lances.
                </p>
                <p>
                  Na quarta há copa ou amistoso. Quinta é dia de treino e sábado
                  fecha o balanço. A liga acontece aos domingos.
                </p>
                <p>
                  Escolha um jogador para vender. A listagem dura quatro dias.
                  Cada oferta é irrevogável.
                </p>
                <p>
                  F1 a F8 abrem os oito menus principais. Esc volta à tela
                  anterior. Clique no escudo para editar o clube ou importar uma
                  imagem. Clique no uniforme para trocar as cores. Use a chave
                  no rodapé para salvar ou criar uma carreira.
                </p>
                <p>{status}</p>
                <button onClick={() => nav(2)}>Escalar equipe</button>　
                <button onClick={() => nav(10)}>Carreira</button>
              </Panel>
            )}
            {page === 22 && <Clubs g={g} edit={edit} />}
            {page === 15 && <Stadium g={g} edit={edit} />}
            {page >= 31 && page <= 36 && (
              <Panel title="Alterar Patrimônio">
                <center>
                  <h3>{E.buildings[work]}</h3>
                  <p>
                    Nível {g.fac[work]} · Caixa {money(g.cash)}
                  </p>
                  <p>
                    {
                      [
                        "500 lugares adicionais",
                        "Vagas para formar juniores",
                        "Treino técnico e físico",
                        "Treino físico",
                        "Receita das lojas",
                        "Receita do clube social",
                        "Atrai sócios gradualmente",
                      ][work]
                    }
                  </p>
                  <p>
                    {g.work
                      ? "Em reforma até " + date(g.work.end)
                      : "Prazo de 7 dias"}
                  </p>
                  <button
                    className="bevel"
                    disabled={
                      !!g.work ||
                      g.fac[work] >= (work ? 6 : 166) ||
                      g.cash - E.reserved(g) - E.cost(g, work) < -500000
                    }
                    onClick={() => {
                      edit((d) => E.build(d, work));
                      nav(7);
                    }}
                  >
                    Construir · {money(E.cost(g, work))}
                  </button>
                </center>
              </Panel>
            )}
            {children}
          </>
        )}
      </div>
      <div className="bottom">
        <div className="offline">
          Temporada {g.season} · v{VERSION.split(".").slice(0, 2).join(".")}
          <br />
          {date(g.day)} · Semana{" "}
          {g.brazil ? ((E.week(g) - 1) % 52) + 1 : E.week(g)}
        </div>
        {icon("BtnSCase", "Agenciamento", () => nav(19))}
        <button title="Estatísticas" onClick={() => nav(13)}>
          <img src={art("StatsOn.jpg")} />
        </button>
        {icon("BtnSearch", "Procurar jogadores", () => nav(6))}
        {icon("BtnOptions", "Opções e carreira", () => nav(10))}
        {icon("BtnMail", "Correio", () => nav(12))}
        <button onClick={() => nav(14)}>Uniforme</button>
        <button onClick={() => nav(6)}>Mercado</button>
        <button onClick={() => nav(22)}>Clubes</button>
        <button onClick={() => nav(18)}>Manual</button>
        <button onClick={() => nav(2)}>Escalar</button>
        <button
          className="exit"
          onClick={() => (isTauri() ? getCurrentWindow().close() : nav(10))}
        >
          Sair
        </button>
      </div>
    </div>
  );
}
export function Agency({ g, edit }: { g: Game; edit: Edit }) {
  const deals = g.agents || [];
  const [query, search] = useState("");
  const prospects = g.clubs
    .slice(1)
    .flatMap((c) => c.players)
    .filter(
      (p) =>
        !deals.some((a) => a.id === p.id) &&
        p.name.toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, 150);
  const [id, pick] = useState(0);
  const p = prospects.find((x) => x.id === id) || prospects[0];
  return (
    <div className="agency">
      <div className="head">Jogadores Agenciados ({deals.length})</div>
      <table>
        <thead>
          <tr>
            {[
              "Nome (idade)",
              "Time atual",
              "Valor pago",
              "Valor atual",
              "Variação total",
              "Rendimento",
              "Início de contrato",
            ].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {deals.map((a) => {
            const c = g.clubs.find((c) => c.players.some((q) => q.id === a.id)),
              q = c?.players.find((q) => q.id === a.id);
            return (
              <tr key={a.id}>
                <td>
                  {a.name} ({q?.age || "—"})
                </td>
                <td>{c?.name || "Aposentado"}</td>
                <td>{money(a.price)}</td>
                <td>{q ? money(E.value(q)) : "—"}</td>
                <td>{q ? money(E.value(q) - a.initial) : "—"}</td>
                <td>{money(a.earned)}</td>
                <td>{date(a.day)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>
        Receba 5% das transferências dos atletas agenciados. As transferências
        entre rivais são simuladas a cada semana.
      </p>
      {g.brazil && (
        <input
          placeholder="Pesquisar atleta"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      {p && (
        <>
          <select value={p.id} onChange={(e) => pick(+e.target.value)}>
            {prospects.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name} ({q.age})
              </option>
            ))}
          </select>{" "}
          <button
            className="bevel"
            disabled={g.cash - E.reserved(g) < round(E.value(p) * 0.025)}
            onClick={() => edit((d) => E.agent(d, p.id))}
          >
            Agenciar por {money(round(E.value(p) * 0.025))}
          </button>
        </>
      )}
      <p>
        Valor total investido {money(deals.reduce((n, a) => n + a.price, 0))}　
        Rendimento {money(deals.reduce((n, a) => n + a.earned, 0))}
      </p>
    </div>
  );
}

export function Clubs({ g, edit }: { g: Game; edit: Edit }) {
  const [division, setDivision] = useState(-1),
    [uf, setUf] = useState(""),
    [ci, pickClub] = useState(0),
    [pid, pickPlayer] = useState(0),
    [price, setPrice] = useState(0),
    [answer, setAnswer] = useState<E.Answer>();
  const clubs = g.clubs
    .map((c, i) => ({ c, i }))
    .filter(
      ({ c, i }) =>
        i > 0 &&
        (division < 0 || c.division === division) &&
        (!uf || c.uf === uf),
    );
  const shown = clubs.slice(0, 120);
  const club = ci ? g.clubs[ci] : undefined;
  const p = club?.players.find((q) => q.id === pid);
  const open = (i: number) => {
    pickClub(i);
    pickPlayer(0);
    setAnswer(undefined);
  };
  const choose = (q: Player) => {
    pickPlayer(q.id);
    setPrice(E.value(q));
    setAnswer(undefined);
  };
  const free = g.cash - E.reserved(g);
  const incoming = g.proposals ?? [];
  const send = (amount: number) => {
    let result: E.Answer | undefined;
    edit((d) => {
      result = E.offer(d, ci, pid, amount);
    });
    setAnswer(result);
  };
  return (
    <div className="clubsPage">
      <div className="head">Clubes e propostas</div>
      {incoming.length > 0 && (
        <div className="incoming">
          <b>Propostas recebidas</b>
          {incoming.map((x) => {
            const q = team(g).players.find((v) => v.id === x.player);
            if (!q) return null;
            return (
              <div key={x.player}>
                {g.clubs[x.club].name} oferece <b>{money(x.price)}</b> por{" "}
                {q.name} (valor {money(E.value(q))}) · até {date(x.end)}{" "}
                <button
                  disabled={team(g).players.length <= E.minRoster}
                  onClick={() =>
                    edit((d) => E.answerProposal(d, x.player, true))
                  }
                >
                  Aceitar (taxa de 4%)
                </button>{" "}
                <button
                  onClick={() =>
                    edit((d) => E.answerProposal(d, x.player, false))
                  }
                >
                  Recusar
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="filters">
        <label>
          Divisão{" "}
          <select
            value={division}
            onChange={(e) => {
              setDivision(+e.target.value);
              open(0);
            }}
          >
            <option value={-1}>Todas</option>
            {divisions.map((d, i) => (
              <option key={d} value={i}>
                {d}
              </option>
            ))}
          </select>
        </label>{" "}
        {g.brazil && (
          <label>
            UF{" "}
            <select
              value={uf}
              onChange={(e) => {
                setUf(e.target.value);
                open(0);
              }}
            >
              <option value="">Todas</option>
              {Object.keys(states).map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
        )}{" "}
        {clubs.length} clubes
      </div>
      <div className="clubsGrid">
        <div className="clubList">
          {shown.map(({ c, i }) => (
            <button
              key={i}
              className={i === ci ? "on" : ""}
              onClick={() => open(i)}
            >
              {c.name}
              {c.division !== undefined && " · " + divisions[c.division]}
            </button>
          ))}
        </div>
        <div className="squad">
          {club ? (
            <>
              <h3>
                {club.name} · {club.players.length} jogadores
              </h3>
              <table>
                <thead>
                  <tr>
                    {[
                      "Nome",
                      "Idade",
                      "Geral",
                      "Valor",
                      "Salário",
                      "Condição",
                    ].map((x) => (
                      <th key={x}>{x}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {club.players
                    .slice()
                    .sort((a, b) => E.overall(b) - E.overall(a))
                    .map((q) => (
                      <tr key={q.id} className={q.id === pid ? "on" : ""}>
                        <td>
                          <button onClick={() => choose(q)}>{q.name}</button>
                        </td>
                        <td>{q.age}</td>
                        <td>{E.overall(q)}</td>
                        <td>{money(E.value(q))}</td>
                        <td>{money(E.wage(q))}</td>
                        <td>
                          {q.injury
                            ? q.injury + " dias lesionado"
                            : "Disponível"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </>
          ) : (
            <p>Escolha um clube para ver o elenco.</p>
          )}
        </div>
        <div className="sheet">
          {p && club && (
            <>
              <h3>{p.name}</h3>
              <Bio p={p} club={club.name} />
              <Attributes p={p} />
              <p>Caixa disponível {money(free)} · o limite é −R$ 500 mil</p>
              <input
                aria-label="Valor da oferta"
                type="number"
                min={100}
                step={100}
                value={price}
                onChange={(e) => {
                  setPrice(Math.round(+e.target.value));
                  setAnswer(undefined);
                }}
              />{" "}
              <button
                className="bevel"
                disabled={free - price < -500000 || price <= 0}
                onClick={() => send(price)}
              >
                Fazer oferta
              </button>
            </>
          )}
          {answer && (
            <p className={"answer " + answer.verdict}>
              {answer.reason}{" "}
              {answer.verdict === "counter" && (
                <button
                  disabled={free - answer.ask < -500000}
                  onClick={() => send(answer.ask)}
                >
                  Aceitar {money(answer.ask)}
                </button>
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Stadium({ g, edit }: { g: Game; edit: Edit }) {
  const stands = E.stadiumSectors(g);
  const [i, select] = useState(1),
    [qty, setQty] = useState(500),
    [preview, show] = useState(false);
  const [spec, set] = useState(stands[1]);
  const [notice, notify] = useState("");
  const plan = { ...spec, count: stands[i].count + qty };
  const view = stands.slice();
  if (preview) view[i] = plan;
  const name = g.stadium || "Monumental de " + team(g).name;
  const submit = (count: number) =>
    edit((d) => {
      if (!E.remodel(d, i, { ...plan, count }))
        notify("Verifique o caixa e o limite de 1.000 a 84.000 lugares.");
      else {
        show(false);
        notify("Obra iniciada.");
      }
    });
  const [rename, change] = useState(false),
    [draft, type] = useState(name),
    [demolish, confirmRemoval] = useState(false);
  function pick(j: number) {
    notify("");
    select(j);
    set(stands[j]);
    show(false);
    confirmRemoval(false);
  }
  return (
    <>
      <Panel title="Alterar Patrimônio">
        <center className="bleachers">
          {rename ? (
            <>
              <input
                maxLength={32}
                value={draft}
                onChange={(e) => type(e.target.value)}
              />{" "}
              <button
                disabled={!draft.trim()}
                onClick={() => {
                  edit((d) => {
                    d.stadium = draft.trim();
                  });
                  change(false);
                }}
              >
                Salvar nome
              </button>{" "}
              <button onClick={() => change(false)}>Cancelar</button>
            </>
          ) : (
            <>
              <strong>{name}</strong>　
              <button
                onClick={() => {
                  type(name);
                  change(true);
                }}
              >
                Alterar nome
              </button>
            </>
          )}
          <div className="sectors">
            {[0, 1, 2, 7, -1, 3, 6, 5, 4].map((j) =>
              j < 0 ? (
                <div key={j}>
                  Gramado
                  <br />
                  Alta qualidade
                </div>
              ) : (
                <button
                  key={j}
                  style={{ color: i === j ? "#e3cc74" : "" }}
                  onClick={() => {
                    pick(j);
                  }}
                >
                  Setor {["NO", "N", "NE", "E", "SE", "S", "SO", "O"][j]}
                  <br />
                  {stands[j].count} assentos
                  <br />
                  Reformar
                </button>
              ),
            )}
          </div>
          {["Tipo de estrutura", "Tipo de assento"].map((label, k) => (
            <label key={label}>
              {label}
              <br />
              <select
                value={k ? spec.seat : spec.material}
                onChange={(e) =>
                  set({ ...spec, [k ? "seat" : "material"]: +e.target.value })
                }
              >
                {(k
                  ? ["Madeira", "Concreto", "Cadeira"]
                  : ["Ferro", "Tijolo", "Concreto"]
                ).map((v, j) => (
                  <option key={j} value={j}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Inclinação em graus
            <br />
            <input
              type="range"
              min={15}
              max={40}
              value={spec.slope}
              onChange={(e) => set({ ...spec, slope: +e.target.value })}
            />
            {spec.slope}°
          </label>
          <label>
            Quantidade
            <br />
            <select value={qty} onChange={(e) => setQty(+e.target.value)}>
              {[500, 1000, 1500, 2000, 3000, 4000, 8000].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <p role="status">
            {notice}{" "}
            {g.work
              ? "Em reforma até " + date(g.work.end)
              : money(E.quote(qty, plan)) + " · 7 dias"}
          </p>
          <button
            className="bevel"
            disabled={
              !!g.work || stands[i].count < qty || E.capacity(g) - qty < 1000
            }
            onClick={() => confirmRemoval(true)}
          >
            Demolir
          </button>
          {demolish && (
            <div>
              Remover {qty} lugares por {money(E.quote(-qty, plan))}?{" "}
              <button
                onClick={() => {
                  submit(stands[i].count - qty);
                  confirmRemoval(false);
                }}
              >
                Confirmar
              </button>{" "}
              <button onClick={() => confirmRemoval(false)}>Cancelar</button>
            </div>
          )}
          　
          <button className="bevel" onClick={() => show(!preview)}>
            {preview ? "Ver atual" : "Pré-visualizar"}
          </button>
          　
          <button
            className="bevel"
            disabled={!!g.work}
            onClick={() => submit(plan.count)}
          >
            Construir
          </button>
        </center>
      </Panel>
      <StadiumView
        stands={view}
        active={i}
        pick={pick}
        preview={preview}
        color={g.colors?.[0] || "#2276b9"}
      />
    </>
  );
}

function Identity({
  g,
  edit,
  close,
  go,
}: {
  g: Game;
  edit: Edit;
  close: () => void;
  go: Props["go"];
}) {
  const [b, set] = useState(g.crest || original),
    [club, name] = useState(team(g).name),
    [owner, manager] = useState(g.owner || ""),
    [error, warn] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    try {
      if (
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 5000000
      )
        throw Error();
      const im = await createImageBitmap(file);
      const canvas = document.createElement("canvas"),
        scale = Math.min(1, 480 / Math.max(im.width, im.height));
      canvas.width = Math.max(1, Math.round(im.width * scale));
      canvas.height = Math.max(1, Math.round(im.height * scale));
      canvas.getContext("2d")!.drawImage(im, 0, 0, canvas.width, canvas.height);
      im.close();
      const image = canvas.toDataURL();
      set((prev) => ({ ...prev, image }));
      warn("");
    } catch {
      warn("Selecione um PNG, JPG ou WebP válido de até 5 MB.");
    }
  }
  return (
    <>
      <Panel title="Editar clube e escudo" frame>
        <div className="identity">
          <Field n="Clube">
            <input
              maxLength={28}
              value={club}
              onChange={(e) => name(e.target.value)}
            />
          </Field>
          <Field n="Dirigente">
            <input
              maxLength={28}
              value={owner}
              onChange={(e) => manager(e.target.value)}
            />
          </Field>
          <Field n="Imagem">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </Field>
          {b.image ? (
            <button onClick={() => set({ ...b, image: undefined })}>
              Remover imagem e usar o editor
            </button>
          ) : (
            <>
              <Field n="Inscrição">
                <input
                  placeholder={club}
                  maxLength={18}
                  value={b.label}
                  onChange={(e) => set({ ...b, label: e.target.value })}
                />
              </Field>
              <Field n="Fundação">
                <input
                  maxLength={4}
                  value={b.year}
                  onChange={(e) =>
                    set({ ...b, year: e.target.value.replace(/\D/g, "") })
                  }
                />
              </Field>
              <Field n="Formato">
                <Pick
                  items={["Clássico", "Redondo", "Angular"]}
                  index={b.shape}
                  on={(shape) => set({ ...b, shape })}
                />
              </Field>
              <Field n="Símbolo">
                <Pick
                  items={["Estrela", "Cruz", "Losango", "Iniciais"]}
                  index={b.mark}
                  on={(mark) => set({ ...b, mark })}
                />
              </Field>
              {(["primary", "secondary", "ink"] as const).map((k, j) => (
                <Field key={k} n={["Centro", "Fundo", "Símbolo e texto"][j]}>
                  <input
                    type="color"
                    value={b[k]}
                    onChange={(e) => set({ ...b, [k]: e.target.value })}
                  />
                </Field>
              ))}
            </>
          )}
          <p role="alert">{error}</p>
          <div className="spread">
            <button onClick={() => set(original)}>Escudo padrão</button>
            <button onClick={close}>Cancelar</button>
            <button
              className="bevel"
              disabled={!club.trim()}
              onClick={() => {
                edit((d) => {
                  d.crest = b;
                  team(d).name = club.trim();
                  d.owner = owner.trim();
                });
                close();
              }}
            >
              Salvar alterações
            </button>
          </div>
        </div>
      </Panel>
      <Panel right title="Prévia">
        <center>
          <br />
          <Badge name={club} crest={b} />
          <h2>{club}</h2>
          <p>{owner}</p>
          <button onClick={() => go(14)}>Personalizar uniforme</button>
        </center>
      </Panel>
    </>
  );
}
