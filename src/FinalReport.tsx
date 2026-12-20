import React from "react";
import { competition, date, mean, money, type Match } from "./game";
import { Kit } from "./sprites";

export function strip(m: Match, i: number) {
  const club = i ? m.b : m.a;
  if (club === 0) return m.homeKit ?? {};
  const shades = [
    "#fafafa",
    "#b63833",
    "#e6c445",
    "#358055",
    "#9c59ba",
    "#e57721",
    "#e7e7e7",
    "#7e2526",
  ];
  return {
    type: 1 + club * 3,
    colors: [
      shades[club % 8],
      club === 6 ? "#303030" : "#eeeeee",
      "#181f24",
      shades[club % 8],
    ],
  };
}

export function FinalReport({
  m,
  names,
  replay,
  close,
}: {
  m: Match;
  names: string[];
  replay: () => void;
  close?: () => void;
}) {
  const side = m.winner === m.a ? 0 : m.winner === m.b ? 1 : -1;
  const result =
    side < 0
      ? "Empate"
      : m.cup
        ? names[side] + " vence na copa"
        : "Vitória de " + names[side];
  const goals = m.events.filter((e) => e.goal);
  const stats = [
    ["Posse de Bola", m.pos + "%", 100 - m.pos + "%"],
    ["Chances de gol", ...m.shots],
    [
      "Cartões amarelos",
      ...[0, 1].map(
        (i) =>
          m.events.filter(
            (e) =>
              e.side === i && (e.card || e.text.startsWith("Cartão amarelo")),
          ).length,
      ),
    ],
    [
      "Desempenho médio",
      ...m.ratings.map((r) =>
        mean(r.map((p) => Math.min(100, p.n * 10))).toFixed(1),
      ),
    ],
    [
      "Destaques",
      ...m.ratings.map(
        (r) => r.slice().sort((a, b) => b.n - a.n)[0]?.name || "—",
      ),
    ],
  ];
  return (
    <section className="finalReport" aria-label="Relatório da partida">
      <h2>Relatório da partida</h2>
      <div>
        {competition(m)} · {date(m.day)} · Fim de jogo
      </div>
      <div className="finalVerdict" role="status">
        <Kit {...strip(m, 0)} />
        <div>
          <strong>{result}</strong>
          {m.pens && <b>Pênaltis · {m.pens.join(" - ")}</b>}
          {m.events.some((e) => e.text.includes("W.O.")) && <b>W.O.</b>}
        </div>
        <Kit {...strip(m, 1)} />
      </div>
      <div className="scoring">
        {goals.length
          ? goals.map((e, j) => {
              const scorer =
                m.ratings[e.side].find(
                  (p) => p.id !== undefined && p.id === e.player,
                )?.name ?? e.text.split(" · ").at(-1)?.split(" balança")[0];
              return (
                <div key={j}>
                  <span>{e.side === 0 && scorer}</span>
                  <b>{e.minute}′</b>
                  <span>{e.side === 1 && scorer}</span>
                </div>
              );
            })
          : "Sem gols no tempo regulamentar"}
      </div>
      <div className="finalStats">
        {stats.map(([label, a, b]) => (
          <div key={label}>
            <strong>{a}</strong>
            <span>{label}</span>
            <strong>{b}</strong>
          </div>
        ))}
      </div>
      <div className="finalCrowd">
        <span>Público</span> · {m.crowd.toLocaleString("pt-BR")} torcedores{" "}
        {m.a === 0 && <>　 Bilheteria · {money(m.crowd * 12)}</>}
        <br />
        {m.stadiumName}
      </div>
      <div className="finalLinks">
        <button onClick={replay}>Rever partida</button>
        {close && (
          <button className="bevel" onClick={close}>
            Continuar
          </button>
        )}
      </div>
    </section>
  );
}
