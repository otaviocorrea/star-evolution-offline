import React, { useState } from "react";
import * as E from "./game";
import { spots, spot, keeper, order, limits, shape, preset } from "./positions";
import "./lineup.css";
type Props = {
  g: E.Game;
  fixture?: E.Fixture;
  edit: (fn: (d: E.Game) => void) => void;
};
type Slot = { id: number; player: number; instruction: number };
const names: Record<string, string> = {
  Gol: "Goleiro",
  Lib: "Líbero",
  Zag: "Zagueiro",
  Lat: "Lateral",
  Vol: "Volante",
  Ala: "Ala",
  Meia: "Meia",
  "M. Ata": "Meia atacante",
  Pont: "Ponteiro",
  Ata: "Atacante",
};
const sortKeys = ["Aptidão", "Nome", "Idade", "Valor", "Salário", ...E.skills];
const duties = ["free", "pen", "captain"] as const;
const attributes = [0, 2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11];
function initialise(g: E.Game, plan: E.MatchPlan) {
  const players = E.lineup(E.team(g), plan.form, plan.selected);
  return (plan.positions ?? preset(plan.form)).map((id, i) => ({
    id,
    player: players[i]?.id || 0,
    instruction: plan.instructions?.[i] || 0,
  }));
}
export function Lineup({ g, fixture: f, edit }: Props) {
  const team = E.team(g),
    pool = team.players;
  const base = f?.plan ?? g;
  const [slots, fill] = useState<Slot[]>(() => initialise(g, base));
  const [bench, reserve] = useState(() =>
    [0, 1, 2, 3].map((i) => {
      const id = base.bench?.[i];
      return id &&
        pool.some((p) => p.id === id && E.eligible(p)) &&
        !slots.some((s) => s.player === id)
        ? id
        : 0;
    }),
  );
  const [leaders, assign] = useState({
    free: base.free,
    pen: base.pen,
    captain: base.captain,
  });
  const [standard, toggle] = useState(false),
    [style, setStyle] = useState(base.style);
  const [opened, open] = useState(-1),
    [focus, show] = useState(slots[0].player),
    [sort, setSort] = useState(0);
  const [compare, compareWith] = useState(false),
    [message, note] = useState(
      f?.plan
        ? "Escalação salva para esta partida."
        : "Clique em uma posição para retirá-la.",
    );
  const [removed, hold] = useState<Slot[]>([]);
  const ids = slots.map((s) => s.id),
    form = shape(ids);
  const byId = (id: number) => pool.find((p) => p.id === id);
  const p = byId(focus) ?? pool[0];
  const starters = slots.map((s) => s.player);
  const valid =
    slots.length === 11 &&
    starters.every((id) => {
      const q = byId(id);
      return q && E.eligible(q);
    }) &&
    new Set(starters).size === 11;
  const dirty = () => {
    open(-1);
    note("Alterações por salvar.");
  };
  function move(id: number) {
    dirty();
    const old = slots.find((s) => s.id === id);
    if (old) {
      hold([old, ...removed]);
      fill(slots.filter((s) => s !== old));
      note("Escolha uma posição colorida para adicionar.");
      return;
    }
    const replacement = removed[0] ?? { instruction: 0, player: 0 };
    hold(removed.slice(1));
    fill([...slots, { ...replacement, id }].sort((a, b) => order(a.id, b.id)));
    show(replacement.player);
  }
  function choose(n: number, id: number) {
    const all = [...starters, ...bench],
      other = all.indexOf(id);
    if (id && other >= 0) all[other] = all[n];
    all[n] = id;
    fill(slots.map((s, i) => ({ ...s, player: all[i] })));
    reserve(all.slice(slots.length));
    hold(removed.map((s) => (s.player === id ? { ...s, player: 0 } : s)));
    show(id);
    dirty();
  }
  function quick(next: string) {
    dirty();
    const positions = next === "auto" ? ids : preset(next);
    const players = E.lineup(team, shape(positions));
    fill(
      positions.map((id, i) => ({
        id,
        player: players[i]?.id || 0,
        instruction: 0,
      })),
    );
    hold([]);
    reserve([0, 0, 0, 0]);
    show(players[0]?.id || 0);
  }
  function value(q: E.Player, role: number) {
    return sort === 0
      ? E.quality(q, role)
      : sort === 2
        ? -q.age
        : sort === 3
          ? E.value(q)
          : sort === 4
            ? E.wage(q)
            : q.s[sort - 5];
  }
  function picker(n: number, role: number, id: number, title: string) {
    return (
      <button
        type="button"
        className="linePick"
        aria-label={title}
        aria-expanded={opened === n}
        onMouseEnter={() => id && show(id)}
        onFocus={() => id && show(id)}
        onClick={() => open(opened === n ? -1 : n)}
      >
        {byId(id)?.name || "Automático"}
        <span>▾</span>
      </button>
    );
  }
  const role =
    opened < 0
      ? 0
      : opened < slots.length
        ? spot(slots[opened].id).role
        : opened - slots.length;
  const ordered = pool
    .slice()
    .sort((a, b) =>
      sort === 1
        ? a.name.localeCompare(b.name)
        : value(b, role) - value(a, role),
    );
  function save() {
    if (!valid) return;
    const plan: E.MatchPlan = {
      form,
      selected: starters,
      positions: ids,
      bench,
      instructions: slots.map((s) => s.instruction),
      style,
      free: 0,
      pen: 0,
      captain: 0,
    };
    for (const k of duties)
      plan[k] = starters.includes(leaders[k]) ? leaders[k] : 0;
    edit((d) => {
      if (f) d.fixtures[g.fixtures.indexOf(f)].plan = plan;
      if (!f || standard) Object.assign(d, structuredClone(plan));
    });
    open(-1);
    note(
      standard || !f
        ? "Escalação padrão salva."
        : "Escalação salva para esta partida.",
    );
  }
  return (
    <div
      className="lineup"
      onKeyDown={(e) => {
        if (e.key === "Escape" && (opened >= 0 || compare)) {
          e.stopPropagation();
          open(-1);
          compareWith(false);
        }
      }}
    >
      <div className="head lineMatch">
        {f ? g.clubs[f.a].name + " × " + g.clubs[f.b].name : "Escalação padrão"}
      </div>
      <div className="linePitch" aria-label="Campo tático">
        {spots.map((s) => {
          const index = ids.indexOf(s.id),
            on = index >= 0;
          const blocked =
            !on &&
            (slots.length === 11 ||
              slots.filter((v) => spot(v.id).role === s.role).length >=
                limits[s.role]);
          const q = byId(slots[index]?.player);
          return (
            <button
              key={s.id}
              className={
                "mark role" +
                s.role +
                (on ? " taken" : "") +
                (on && q === p ? " inspecting" : "")
              }
              style={{ left: 2 + s.col * 45, top: s.y - 56 - 5 }}
              disabled={blocked}
              title={names[s.label] + (q ? " · " + q.name : "")}
              aria-label={
                (on ? "Retirar " : "Adicionar ") + s.label + " " + s.id
              }
              onMouseEnter={() => q && show(q.id)}
              onClick={() => (s.id === keeper ? open(0) : move(s.id))}
            >
              {on && <small>{index + 1}</small>}
              {s.label}
            </button>
          );
        })}
      </div>
      <div className="lineInfo">
        {f && (
          <>
            {E.date(f.day)}
            <br />
            {E.competition(f)}
          </>
        )}
        <p>{slots.length}/11</p>
        {["Defesa", "Meio", "Ataque"].map((label, i) => (
          <div key={label} className={"role" + (i + 1)}>
            {label}
            <br />
            {form.split("-")[i]} / {limits[i + 1]}
          </div>
        ))}
      </div>
      <div className="lineFormation">
        Formação<strong>{form}</strong>
        <button
          className="bevel"
          onClick={() => {
            dirty();
            hold([]);
            fill(slots.slice(0, 1));
            note("Adicione dez posições no campo.");
          }}
        >
          Limpar
        </button>
      </div>
      <div className="lineStyle">
        <label>
          Postura
          <select
            value={style}
            onChange={(e) => {
              setStyle(+e.target.value);
              dirty();
            }}
          >
            {["Defensiva", "Equilibrada", "Ofensiva"].map((x, i) => (
              <option key={x} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="lineStatus" role="status">
        {message}
      </div>
      <div className="head lineName">
        {p.name} · {p.age} anos{" "}
        <small>
          {p.injury
            ? p.injury + " dias lesionado"
            : p.ban
              ? "Suspenso"
              : Math.round(p.energy) + "% energia"}
        </small>
      </div>
      <div className="lineAttrs">
        {attributes.map((i) => (
          <div key={i}>
            <b>{E.skills[i]}</b>{" "}
            <span title={String(p.s[i])}>
              {E.levels[Math.min(14, Math.floor(p.s[i] * 0.15))]}
            </span>
          </div>
        ))}
      </div>
      <div className="lineStarters">
        <div className="lineTitle">
          <select
            aria-label="Ordenar jogadores"
            value={sort}
            onChange={(e) => setSort(+e.target.value)}
          >
            {sortKeys.map((k, i) => (
              <option value={i} key={k}>
                {k}
              </option>
            ))}
          </select>
          Titulares
        </div>
        {Array.from({ length: 11 }, (_, i) => {
          const slot = slots[i];
          if (!slot)
            return (
              <div className="lineRow empty" key={i}>
                Escolha uma posição no campo
              </div>
            );
          const pos = spot(slot.id);
          return (
            <div
              key={i}
              className={
                "lineRow" + (slot.player === focus ? " highlighted" : "")
              }
            >
              <button title={names[pos.label]} onClick={() => open(i)}>
                {i + 1}. {pos.label}
              </button>
              {picker(i, pos.role, slot.player, "Titular " + (i + 1))}
              {i !== 0 && (
                <button
                  title={["Recuar", "Normal", "Avançar"][slot.instruction + 1]}
                  aria-label={"Instrução " + (i + 1)}
                  onClick={() => {
                    fill(
                      slots.map((s, j) =>
                        j === i
                          ? {
                              ...s,
                              instruction:
                                s.instruction === 1 ? -1 : s.instruction + 1,
                            }
                          : s,
                      ),
                    );
                    dirty();
                  }}
                >
                  {["↓", "↔", "↑"][slot.instruction + 1]}
                </button>
              )}
            </div>
          );
        })}
        <label className="lineQuick">
          Escalação rápida
          <select
            aria-label="Escalação rápida"
            value=""
            onChange={(e) => quick(e.target.value)}
          >
            <option value="" disabled>
              Escolher esquema
            </option>
            <option value="auto" disabled={slots.length !== 11}>
              Melhores disponíveis
            </option>
            {E.forms.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="lineBench">
        <button onClick={() => compareWith(true)}>Comparar jogadores</button>
        <h4>Reservas</h4>
        {["Goleiro", "Defesa", "Meio", "Ataque"].map((label, i) => (
          <div key={label}>
            {label}
            {picker(slots.length + i, i, bench[i], "Reserva " + label)}
          </div>
        ))}
        {duties.map((k, i) => (
          <label key={k}>
            {["Batedor de Faltas", "Batedor de Pênaltis", "Capitão"][i]}
            <select
              value={starters.includes(leaders[k]) ? leaders[k] : 0}
              onChange={(e) => {
                assign({ ...leaders, [k]: +e.target.value });
                dirty();
              }}
            >
              <option value="0">Automático</option>
              {starters.filter(Boolean).map((id) => (
                <option key={id} value={id}>
                  {byId(id)?.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <label className="lineDefault">
        <input
          type="checkbox"
          checked={standard || !f}
          disabled={!f}
          onChange={(e) => {
            toggle(e.target.checked);
            dirty();
          }}
        />{" "}
        Salvar como escalação padrão
      </label>
      <button className="bevel lineSave" disabled={!valid} onClick={save}>
        Salvar
      </button>
      {opened >= 0 && (
        <>
          <button
            className="lineDismiss"
            aria-label="Fechar lista"
            onClick={() => open(-1)}
          />
          <div className="lineMenu">
            <div className="windows">
              {opened < slots.length ? "Titular " + (opened + 1) : "Reserva"} ·{" "}
              {E.lanes[role]}
              <button onClick={() => open(-1)}>×</button>
            </div>
            {opened >= slots.length && (
              <button onClick={() => choose(opened, 0)}>Automático</button>
            )}
            {ordered.map((q) => (
              <button
                key={q.id}
                disabled={!E.eligible(q)}
                onMouseEnter={() => show(q.id)}
                onFocus={() => show(q.id)}
                onClick={() => choose(opened, q.id)}
              >
                <span>{q.name}</span>
                <small>
                  {!E.eligible(q)
                    ? "Indisponível"
                    : starters.includes(q.id)
                      ? "Titular " + (starters.indexOf(q.id) + 1)
                      : bench.includes(q.id)
                        ? "Reserva"
                        : "Livre"}
                </small>
                <b>{E.quality(q, role)}</b>
              </button>
            ))}
          </div>
        </>
      )}
      {compare && (
        <div className="lineCompare">
          <div className="windows">
            Comparar jogadores
            <button onClick={() => compareWith(false)}>×</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Jogador</th>
                {E.skills.map((s, i) => (
                  <th key={i}>
                    <button title={s} onClick={() => setSort(i + 5)}>
                      {s.slice(0, 3)}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ordered.map((q) => (
                <tr key={q.id}>
                  <td>{q.name}</td>
                  {q.s.map((v, i) => (
                    <td
                      style={{
                        color: v > 70 ? "#b7e29f" : v < 35 ? "#c98776" : "#bbb",
                      }}
                      key={i}
                    >
                      {Math.round(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <button className="bevel" onClick={() => compareWith(false)}>
            Voltar à escalação
          </button>
        </div>
      )}
    </div>
  );
}
