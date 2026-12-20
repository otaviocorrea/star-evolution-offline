import { FinalReport, strip } from "./FinalReport";
import { Kit } from "./sprites";
import React, { useEffect, useRef, useState } from "react";
import {
  competition,
  date,
  mean,
  round,
  type Game,
  type Match,
  type Rating,
} from "./game";
import { spot } from "./positions";
import "./report.css";

const sectorNames = [
  "Defesa Esquerda",
  "Defesa Central",
  "Defesa Direita",
  "Meio de Campo",
  "Ataque Esquerdo",
  "Ataque Central",
  "Ataque Direito",
];
const tabs = ["Notas", "Escalações", "Resumo", "Relatório"];
const grade = (n: number) =>
  [
    "Terrível",
    "Péssima",
    "Ruim",
    "Fraca",
    "Razoável",
    "Boa",
    "Excelente",
    "Formidável",
    "Fenomenal",
    "Brilhante",
    "Magnífica",
    "Genial",
    "Titânica",
    "Lendária",
    "Divina",
  ][Math.max(0, Math.min(14, Math.floor(n * 0.15)))];
const rating = (p: Rating) => Math.min(100, round(p.n * 10));
function Notes({ m }: { m: Match }) {
  const best = m.ratings.map(
    (side) => side.slice().sort((a, b) => b.n - a.n)[0],
  );
  const pair = (a: number, b: number) => (
    <div className="notePair" key={a}>
      <span>{sectorNames[a]}</span>
      <b title={String(m.power[0][a])}>{grade(m.power[0][a])}</b>
      <b title={String(m.power[1][b])}>{grade(m.power[1][b])}</b>
      <span>{sectorNames[b]}</span>
    </div>
  );
  return (
    <div className="matchNotes">
      {pair(3, 3)}
      <div className="ballShare">
        <b>{m.pos}%</b>Posse de Bola<b>{100 - m.pos}%</b>
      </div>
      <div className="posBar">
        <div style={{ width: m.pos + "%" }} />
      </div>
      {pair(0, 6)}
      {pair(1, 5)}
      {pair(2, 4)}
      <div className="sectorGap" />
      {pair(4, 2)}
      {pair(5, 1)}
      {pair(6, 0)}
      <div className="notePair chances">
        <span>Chances de Gol</span>
        <b>{m.shots[0]}</b>
        <b>{m.shots[1]}</b>
        <span>Chances de Gol</span>
      </div>
      <div className="standouts">
        {best.map((p, i) => (
          <div key={i}>
            Melhor em Campo<strong>{p?.name ?? "—"}</strong>Desempenho médio
            <strong>{mean(m.ratings[i].map(rating)).toFixed(1)}</strong>
          </div>
        ))}
      </div>
      <div className="attendance">
        {m.pens && <strong>Pênaltis · {m.pens.join(" - ")}</strong>}
        {m.events.some((e) => e.text.includes("W.O.")) && (
          <strong>Jogo vencido por W.O.</strong>
        )}
        <h4>Público</h4>
        {m.seats !== undefined && (
          <>
            Geral · {(m.crowd - m.seats).toLocaleString("pt-BR")}　 Cadeira ·{" "}
            {m.seats.toLocaleString("pt-BR")}
            <br />
          </>
        )}
        <b>{m.crowd.toLocaleString("pt-BR")} torcedores</b>
        <br />
        {m.stadiumName}
      </div>
    </div>
  );
}
function Field({ m, minute }: { m: Match; minute: number }) {
  const [visible, set] = useState([true, true]),
    [player, select] = useState("");
  if (!m.positionsAtStart)
    return (
      <div className="missingPlan">
        A formação desta partida antiga não foi registrada. As notas dos atletas
        estão nas laterais.
      </div>
    );
  return (
    <div className="matchField">
      <div className="reportPitch">
        {m.positionsAtStart.map(
          (line, i) =>
            visible[i] &&
            line.map((id, j) => {
              const s = spot(id),
                p = m.ratings[i].find(
                  (x) =>
                    x.slot === j &&
                    (x.entry ?? 0) <= minute &&
                    (x.exit === undefined || x.exit > minute),
                );
              if (!p || !s) return null;
              const x = 16 + (514 - s.y) * 0.56,
                y = 23 + s.col * 44.5;
              return (
                <button
                  key={i + "-" + j}
                  style={{ left: i ? 500 - x : x, top: i ? 315 - y : y }}
                  className={"shirt side" + i}
                  title={p.name}
                  onClick={() => select(p.name + " · " + s.label)}
                  onMouseEnter={() => select(p.name + " · " + s.label)}
                >
                  <Kit {...strip(m, i)} />
                  <span>{m.ratings[i].indexOf(p) + 1}</span>
                </button>
              );
            }),
        )}
      </div>
      <strong>{player || "Selecione um uniforme para ver o jogador."}</strong>
      <div className="showTeams">
        {["Casa", "Fora"].map((s, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={visible[i]}
              onChange={() => set(visible.map((v, j) => (j === i ? !v : v)))}
            />
            {s}
          </label>
        ))}
      </div>
    </div>
  );
}
function Players({
  m,
  i,
  minute,
  done,
}: {
  m: Match;
  i: number;
  minute: number;
  done: boolean;
}) {
  return (
    <div className={"reportSide side" + i}>
      {m.ratings[i].map((p, j) => {
        if ((p.entry ?? 0) > minute) return null;
        const history = m.events.filter(
          (e) => e.minute <= minute && e.side === i,
        );
        // Builds before the match report stored just the commentary and the final eleven.
        const uniqueName =
          p.id === undefined &&
          m.ratings[i].filter((row) => row.name === p.name).length === 1;
        const own = history.filter((e) =>
          p.id !== undefined
            ? e.player === p.id
            : uniqueName &&
              ((e.goal &&
                e.text.endsWith(" · " + p.name + " balança a rede!")) ||
                e.text === "Cartão amarelo para " + p.name + "."),
        );
        const goals = own.filter((e) => e.goal).length,
          assists = history.filter(
            (e) => p.id !== undefined && e.assist === p.id,
          ).length;
        const cards = own.filter(
          (e) => e.card || e.text.startsWith("Cartão amarelo para "),
        ).length;
        const out = p.exit !== undefined && p.exit <= minute;
        const played = Math.min(p.exit ?? 90, minute) - (p.entry ?? 0);
        const entered = uniqueName
          ? m.events.find(
              (e) => e.side === i && e.text.endsWith("Entra " + p.name + "."),
            )
          : undefined;
        if (entered && entered.minute > minute) return null;
        return (
          <div
            className={"reportPlayer" + (p.entry ? " substitute" : "")}
            key={j}
          >
            <div>
              <span>{j + 1}</span>
              <b>{p.name}</b>
            </div>
            <div className="matchNumbers">
              <small>
                {p.id !== undefined
                  ? played + "′"
                  : entered
                    ? minute - entered.minute + "′"
                    : "—"}
              </small>
              <span title="Situação">
                {cards > 0 && <i className="cardYellow" />}
                {out ? " ✚" : p.entry ? " ↑" : ""}
              </span>
              <span title="Assistências">{assists ? "A " + assists : ""}</span>
              <span title="Gols">{goals ? "⚽ " + goals : ""}</span>
              <b title="Nota">{done ? rating(p) : "–"}</b>
            </div>
          </div>
        );
      })}
      {Array.from(
        {
          length: Math.max(
            0,
            14 - m.ratings[i].filter((p) => (p.entry ?? 0) <= minute).length,
          ),
        },
        (_, j) => (
          <div
            aria-hidden
            key={"blank" + j}
            className="reportPlayer emptyPlayer"
          >
            <div />
            <div />
          </div>
        ),
      )}
    </div>
  );
}
export function MatchReport({
  g,
  m,
  live,
  close,
  forceFinal = 0,
}: {
  g: Game;
  m: Match;
  live: boolean;
  close?: () => void;
  forceFinal?: number;
}) {
  const kicks = m.shootout ?? [],
    end =
      m.events.find((e) => e.text.includes("W.O."))?.minute ??
      90 + kicks.length;
  const [tick, seek] = useState(live ? 0 : end),
    [speed, rate] = useState(1),
    [tab, open] = useState(live && end > 0 ? 2 : 3);
  const feed = useRef<HTMLDivElement>(null);
  const done = tick >= end,
    minute = Math.min(90, tick);
  const names = m.clubNames ?? [g.clubs[m.a].name, g.clubs[m.b].name];
  const actions = m.events.filter(
    (e) =>
      (done || e.minute <= minute) &&
      (done || (!e.shootout && !e.text.startsWith("Fim de jogo"))),
  );
  const shoot = kicks.slice(0, Math.max(0, tick - 90));
  const goals = [0, 1].map((i) =>
    done ? m.score[i] : actions.filter((e) => e.goal && e.side === i).length,
  );
  const penalties = [0, 1].map(
    (i) => shoot.filter((k) => k.side === i && k.scored).length,
  );
  const finish = () => {
    seek(end);
    open(3);
  };
  useEffect(() => {
    if (forceFinal) finish();
  }, [forceFinal]);
  useEffect(() => {
    if (!speed || done) return;
    const id = window.setTimeout(() => {
      if (tick + 1 >= end) finish();
      else seek(tick + 1);
    }, 1000 / speed);
    return () => window.clearTimeout(id);
  }, [tick, speed, end]);
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [actions.length, shoot.length, tab]);
  const lines = actions.filter(
    (e) => !e.shootout && !e.text.startsWith("Fim de jogo"),
  );
  const summary = actions.filter(
    (e) => e.shootout || e.text.startsWith("Fim de jogo"),
  );
  return (
    <div className="matchReport" data-phase={done ? "final" : "live"}>
      <div className="reportHeading">
        <span>{names[0]}</span>
        <strong aria-label="Placar">{goals.join(" - ")}</strong>
        <span>{names[1]}</span>
      </div>
      <Players m={m} i={0} minute={minute} done={done} />
      <Players m={m} i={1} minute={minute} done={done} />
      <div className="reportMiddle">
        {tab === 3 && done && (
          <FinalReport
            m={m}
            names={names}
            close={close}
            replay={() => {
              seek(0);
              rate(1);
              open(2);
            }}
          />
        )}
        {tab === 0 && <Notes m={m} />}
        {tab === 1 && <Field m={m} minute={minute} />}
        {tab === 2 && (
          <>
            <div className="liveTitle">
              {done
                ? "FIM DE JOGO"
                : tick >= 90
                  ? "PÊNALTIS"
                  : tick === 45
                    ? "INTERVALO"
                    : speed
                      ? "AO VIVO!"
                      : "PAUSA"}
            </div>
            <div className="matchMinute">
              {tick >= 90 && m.pens
                ? "Pênaltis · " + (done ? m.pens : penalties).join(" - ")
                : minute + " Minutos"}
            </div>
            <div className="matchMemo" ref={feed} role="log">
              <p>
                {date(m.day)} · {competition(m)}
                <br />
                {names.join(" × ")}
              </p>
              {!m.events.some((e) => e.minute === 0) && (
                <p>
                  <b>0′</b> Apita o juiz. Bola rolando, começa o jogo!
                </p>
              )}
              {lines.map((e, j) => (
                <p
                  key={j}
                  className={
                    e.goal ? "isGoal" : e.card || e.injury ? "infraction" : ""
                  }
                >
                  <b>
                    {e.minute}′ {e.side >= 0 && names[e.side]}
                  </b>{" "}
                  {e.text}
                </p>
              ))}
              {shoot.map((k, i) => (
                <p key={"p" + i}>
                  <b>{names[k.side]}</b> · {k.name}{" "}
                  {k.scored ? "converte a cobrança!" : "perde a cobrança."}
                </p>
              ))}
              {summary.map((e, i) => (
                <p key={"s" + i}>
                  <b>{e.text}</b>
                </p>
              ))}
            </div>
            <div className="memoScroll">
              {[-1, 1].map((d) => (
                <button
                  className="bevel"
                  key={d}
                  aria-label={d < 0 ? "Subir" : "Descer"}
                  onClick={() => feed.current?.scrollBy(0, 100 * d)}
                >
                  {d < 0 ? "▲" : "▼"}
                </button>
              ))}
            </div>
            <div className="replayControls">
              {!done && (
                <button onClick={() => rate(speed ? 0 : 1)}>
                  {speed ? "Pausar" : "Continuar"}
                </button>
              )}
              <button
                className="bevel"
                onClick={() => {
                  if (done) {
                    seek(0);
                    rate(1);
                  } else finish();
                }}
              >
                {done ? "Rever partida" : "Ver Resultado"}
              </button>
              {!done && (
                <button
                  onClick={() => rate(speed === 1 ? 4 : speed === 4 ? 12 : 1)}
                >
                  {speed || 1}×
                </button>
              )}
            </div>
          </>
        )}
        <div className="reportTabs">
          {tabs.map((name, i) => (
            <button
              key={name}
              className="bevel"
              disabled={!done && (i === 0 || i === 3)}
              aria-pressed={tab === i}
              onClick={() => open(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
