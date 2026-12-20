import { optimize, juniors } from "./brasil";
import { Setup } from "./Setup";
import React, { useState } from "react";

import * as E from "./game";
import type { Game, Player, Match, Fixture } from "./game";
import { save, load } from "./storage";
import "./style.css";

import { Classic, Agency } from "./Classic";
import { UpdateBanner } from "./UpdateBanner";
const { mine, team, round, money, date, skills, overall, standings } = E;
const colors = [
  "#bafb6a",
  "#ffb762",
  "#84b7fa",
  "#f18e88",
  "#c9a5fd",
  "#75e2d3",
  "#ecc560",
  "#ff94bc",
];
function Select({
  label,
  options,
  index,
  on,
}: {
  label: string;
  options: string[];
  index: number;
  on: (i: number) => void;
}) {
  return (
    <label>
      {label}
      <select value={index} onChange={(e) => on(+e.target.value)}>
        {options.map((x, i) => (
          <option key={i} value={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
}
type Edit = (fn: (g: Game) => unknown) => void;
function Squad({ g, edit }: { g: Game; edit: Edit }) {
  const roster = team(g).players;
  const [a, A] = useState(0),
    [b, B] = useState(1),
    [price, P] = useState(50000);
  const x = roster[a] || roster[0],
    y = roster[b] || roster[1];
  return (
    <div className="grid">
      <section>
        <h2>Plantel · {roster.length}</h2>
        {roster.map((p, i) => (
          <button
            key={p.id}
            onClick={() => A(i)}
            className={"row full " + (x === p ? "active" : "")}
          >
            <span>
              {p.name} · {p.age}a
            </span>
            <small>
              {p.injury
                ? "Lesão " + p.injury + "d"
                : p.energy.toFixed(0) + "% energia"}
            </small>
            <b>{overall(p)}</b>
          </button>
        ))}
      </section>
      <section>
        <h2>Comparar jogadores</h2>
        <div className="grid">
          {[x, y].map((p, i) => (
            <Select
              key={i}
              label={i ? "Comparar com" : "Atleta selecionado"}
              options={roster.map((p) => p.name)}
              index={roster.indexOf(p)}
              on={i ? B : A}
            />
          ))}
        </div>
        {skills.map((s, i) => (
          <div className="row line" key={s}>
            <span>{s}</span>
            <span className="green">
              {E.levels[Math.min(14, Math.floor(x.s[i] * 0.15))]} ·{" "}
              {round(x.s[i])}
            </span>
            <b>{round(y.s[i])}</b>
          </div>
        ))}
        <h3>{x.name}</h3>
        <p>
          {x.games} jogos · {x.goals} gols · Salário {money(E.wage(x))}
        </p>
        <p>Avaliação {money(E.value(x))}</p>
        <label>
          Preço de abertura
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => P(+e.target.value)}
          />
        </label>
        <p>
          Taxa de 4% · {money(price * 0.04)}. O atleta sai da escalação por
          quatro dias.
        </p>
        <button
          disabled={
            roster.length <= 12 ||
            price < 0 ||
            price > 1e7 ||
            !Number.isInteger(price) ||
            g.cash - E.reserved(g) < price * 0.04
          }
          onClick={() => {
            edit((d) => E.sell(d, team(d).players[roster.indexOf(x)], price));
            A(0);
          }}
        >
          Abrir leilão
        </button>
      </section>
    </div>
  );
}
export function App({ initial }: { initial: Game | null }) {
  const [starting, set] = useState(initial);
  if (!starting)
    return (
      <Setup
        start={async (g) => {
          await save(g);
          set(g);
        }}
      />
    );
  return <Career initial={starting} />;
}
function Base({ g }: { g: Game }) {
  const { side, form } = optimize(juniors(g, 0));
  const game = E.upcoming(g).find((f) => f.tournament === "Copa de Juniores");
  return (
    <details>
      <summary>Copa de Juniores · {form}</summary>
      <p>
        Escalação automática até 20 anos. A base local completa o elenco.{" "}
        {game ? "Próximo jogo em " + date(game.day) + "." : ""}
      </p>
      {side.map((p, i) => (
        <div key={p.id} className="row line">
          <span>
            {E.lanes[E.roles(form)[i]]} · {p.name}
          </span>
          <b>{p.age} anos</b>
        </div>
      ))}
    </details>
  );
}
function Career({ initial }: { initial: Game }) {
  const [setup, create] = useState(false);
  const [g, set] = useState(initial),
    [page, nav] = useState(0),
    [match, watch] = useState<{ m: Match; live: boolean } | null>(() => {
      const m = initial.results.find(
        (r) => r.day === initial.pendingReport && mine(r),
      );
      return m ? { m, live: false } : null;
    }),
    [status, note] = useState("Carreira local"),
    [confirm, ask] = useState(""),
    [search, filter] = useState(""),
    [age, limit] = useState(35),
    [attr, by] = useState(8);
  const c = team(g),
    next = E.upcoming(g)[0],
    table = standings(g),
    rank = table.indexOf(c) + 1;
  const commit = (next: Game) => {
    set(next);
    note("Salvando…");
    save(next)
      .then(() => note("Salvo neste dispositivo"))
      .catch(() => note("Falha ao salvar. Exporte a carreira."));
  };
  const edit: Edit = (fn) => {
    const d = structuredClone(g);
    fn(d);
    commit(d);
  };
  function forward(skip: boolean) {
    const d = structuredClone(g);
    for (let i = 0; i < (skip ? (g.brazil ? 364 : 98) : 1); i++) {
      const m = E.advance(d);
      if (m) {
        d.pendingReport = m.day;
        watch({ m, live: true });
        break;
      }
    }
    commit(d);
  }
  const manual = async () => {
    try {
      await save(g, "manual");
      note("Cópia manual salva");
    } catch {
      note("Erro ao salvar cópia");
    }
  };
  async function restore(slot = "manual") {
    try {
      const old = await load(slot);
      if (old) {
        if (slot === "previous") await save(g, "previous");
        watch(null);
        commit(old);
        nav(0);
      } else note("Sem cópia manual");
    } catch {
      note("Erro ao ler cópia");
    }
  }
  const change = (
    key: "focus" | "physical" | "target" | "medical" | "intensity",
    label: string,
    options: string[],
    offset = 0,
  ) => (
    <Select
      label={label}
      options={options}
      index={g[key] + offset}
      on={(i) => edit((d) => (d[key] = i - offset))}
    />
  );
  if (setup)
    return (
      <Setup
        cancel={() => create(false)}
        start={async (next) => {
          await save(g, "previous");
          await save(next);
          watch(null);
          set(next);
          nav(0);
          ask("");
          note("Clube criado");
          create(false);
        }}
      />
    );

  const last = g.results.find(mine);
  return (
    <>
      <UpdateBanner />
      <Classic
        g={g}
        page={page}
        edit={edit}
        go={nav}
        forward={forward}
        watch={(m) => watch({ m, live: false })}
        report={match}
        closeReport={() => {
          if (g.pendingReport !== undefined)
            edit((d) => {
              delete d.pendingReport;
            });
          watch(null);
        }}
        status={status}
      >
        {page === 19 && <Agency g={g} edit={edit} />}
        {(page === 5 || page === 10 || page === 17) && (
          <div className="legacy">
            {page === 17 && <Squad g={g} edit={edit} />}
            {page === 5 && (
              <div className="grid">
                <section>
                  <h2>
                    Alojamento · {g.academy.length}/{E.beds(g)}
                  </h2>
                  <p>
                    Cada nível abre cinco vagas. O último melhora apenas o
                    treino. Busque um jovem por semana.
                  </p>
                  {!E.beds(g) && (
                    <button onClick={() => nav(7)}>
                      Construir alojamento →
                    </button>
                  )}
                  {E.scoutFees.map((v, i) => (
                    <button
                      key={i}
                      className="full row"
                      disabled={
                        g.scouted === E.week(g) ||
                        E.beds(g) <= g.academy.length ||
                        g.cash - E.reserved(g) < v
                      }
                      onClick={() => edit((d) => E.scout(d, i))}
                    >
                      {
                        [
                          "Peneirão local",
                          "Peneirão regional",
                          "Nacional",
                          "Internacional",
                        ][i]
                      }
                      <b>{money(v)}</b>
                    </button>
                  ))}
                </section>
                <section>
                  {g.brazil && <Base g={g} />}
                  <h2>Em formação</h2>
                  {!g.academy.length && <p>Ainda não há juniores no clube.</p>}
                  {g.academy.map((j, i) => (
                    <div key={i} className="row line">
                      {j.p.name} · {j.p.age}a · {overall(j.p)}
                      <button
                        disabled={!!j.weeks}
                        onClick={() =>
                          edit((d) =>
                            team(d).players.push(d.academy.splice(i, 1)[0].p),
                          )
                        }
                      >
                        {j.weeks ? j.weeks + " semanas" : "Promover"}
                      </button>
                    </div>
                  ))}
                </section>
              </div>
            )}
            {page === 10 && (
              <div className="grid">
                <section>
                  <h2>Carreira offline</h2>
                  <p>
                    {status}. O jogo salva automaticamente após cada decisão. A
                    cópia manual permanece até ser substituída.
                  </p>
                  <div className="actions">
                    <button onClick={manual}>Salvar cópia</button>
                    <button onClick={() => ask("restaurar")}>
                      Restaurar cópia
                    </button>
                    <button
                      onClick={() => {
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(
                          new Blob([JSON.stringify(g)], {
                            type: "application/json",
                          }),
                        );
                        a.download = "carreira.json";
                        a.click();
                        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
                      }}
                    >
                      Exportar JSON
                    </button>
                  </div>
                  <h3>Gerenciar carreiras</h3>
                  <p>
                    O cadastro começa em branco. O novo clube substitui a
                    carreira ativa só depois da confirmação. A cópia manual é
                    independente.
                  </p>
                  <button onClick={() => create(true)}>Nova carreira</button>　
                  <button onClick={() => ask("trocar pela carreira anterior")}>
                    Carreira anterior
                  </button>
                  {confirm && (
                    <div>
                      <p>Deseja {confirm} e substituir a carreira atual?</p>
                      <button
                        onClick={() => {
                          void restore(
                            confirm === "restaurar" ? "manual" : "previous",
                          );
                          ask("");
                        }}
                      >
                        Confirmar
                      </button>{" "}
                      <button onClick={() => ask("")}>Cancelar</button>
                    </div>
                  )}
                </section>
                <section>
                  <h2>Galeria de temporadas</h2>
                  {g.history.length ? (
                    g.history.map((s) => <p key={s}>{s}</p>)
                  ) : (
                    <p>
                      Complete as 14 rodadas para registrar o primeiro campeão.
                    </p>
                  )}
                </section>
              </div>
            )}
          </div>
        )}
      </Classic>
    </>
  );
}
