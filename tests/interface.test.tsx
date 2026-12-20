// @vitest-environment jsdom
import React, { useState } from "react";
import { test, expect, afterEach, vi } from "vitest";
import { render, fireEvent, cleanup, screen } from "@testing-library/react";
import { Classic } from "../src/Classic";
import { newGame, Game } from "../src/game";
vi.mock("../src/StadiumView", () => ({
  StadiumView: ({ stands, active }: any) => (
    <div>
      Setor {active} com {stands[active].count}
    </div>
  ),
}));
afterEach(cleanup);
let save: Game;
function Harness({ setup }: { setup?: (g: Game) => void }) {
  const [g, set] = useState(() => {
      const n = newGame("Clube A", 123);
      setup?.(n);
      return n;
    }),
    [page, go] = useState(0);
  save = g;
  return (
    <Classic
      g={g}
      page={page}
      go={go}
      edit={(fn) => {
        const d = structuredClone(g);
        fn(d);
        set(d);
      }}
      status=""
      forward={() => {}}
      watch={() => {}}
    >
      {null}
    </Classic>
  );
}
const click = (s: string) => fireEvent.click(screen.getByText(s));
test("escudo tem editor próprio, salva e permite cancelar", () => {
  const { container } = render(<Harness />);
  expect(container.textContent).not.toMatch(/online|offline|VIP/i);
  expect(save.crest).toBeUndefined();
  expect(screen.getByText("Sem escudo")).toBeTruthy();
  click("Criar escudo");
  fireEvent.change(container.querySelector(".identity input")!, {
    target: { value: "Aurora" },
  });
  fireEvent.change(container.querySelector(".identity select")!, {
    target: { value: "1" },
  });
  fireEvent.change(container.querySelector("input[type=color]")!, {
    target: { value: "#ff0088" },
  });
  click("Salvar alterações");
  expect(save.clubs[0].name).toBe("Aurora");
  expect(save.crest?.primary).toBe("#ff0088");
  expect(save.crest?.shape).toBe(1);
  click("Editar escudo");
  click("Escudo padrão");
  click("Cancelar");
  expect(save.crest?.shape).toBe(1);
  click("Editar uniforme");
  expect(screen.getByText("Tipo de uniforme")).toBeTruthy();
});
test("notícias e classificação abrem os detalhes corretos", () => {
  const { container } = render(<Harness />);
  fireEvent.click(container.querySelector(".newsItem")!);
  expect(screen.getByText("Mensagem")).toBeTruthy();
  fireEvent.click(screen.getByTitle("Voltar"));
  click("Série C.4");
  fireEvent.click(container.querySelector("tbody button")!);
  expect(container.querySelectorAll(".playersList button")).toHaveLength(20);
  click("Voltar à liga");
  expect(container.querySelector(".directory")).toBeNull();
});
test("reforma só altera prévia antes da obra", () => {
  render(<Harness />);
  click("Patrimônio");
  click("Ver estádio");
  click("Alterar nome");
  click("Salvar nome");
  click("Pré-visualizar");
  expect(screen.getByText("Setor 1 com 1000")).toBeTruthy();
  click("Construir");
  expect(save.work?.sector).toBe(1);
  expect(screen.getByText("Setor 1 com 500")).toBeTruthy();
});

test("campo permite redesenhar a formação, sem mudar o padrão para outros jogos", () => {
  const { container } = render(<Harness />);
  click("Escalar");
  expect(container.querySelectorAll(".mark")).toHaveLength(65);
  expect(container.querySelectorAll(".mark.taken")).toHaveLength(11);
  fireEvent.click(screen.getByLabelText("Retirar Lat 4140"));
  expect((screen.getByText("Salvar") as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByLabelText("Adicionar Ata 1423"));
  click("Salvar");
  expect(save.form).toBe("4-4-2");
  expect(save.fixtures.find((f) => f.plan)?.plan?.form).toBe("3-4-3");
  fireEvent.click(screen.getByLabelText("Salvar como escalação padrão"));
  click("Salvar");
  expect(save.form).toBe("3-4-3");
});
test("suplente e titular podem trocar sem duplicar jogador", () => {
  const { container } = render(<Harness />);
  click("Escalar");
  const first = save.selected[0];
  const sub = save.clubs[0].players.find((q) => !save.selected.includes(q.id))!;
  fireEvent.click(screen.getByLabelText("Reserva Goleiro"));
  fireEvent.click(
    [...container.querySelectorAll(".lineMenu button")].find((el) =>
      el.textContent?.includes(sub.name),
    )!,
  );
  fireEvent.click(screen.getByLabelText("Titular 1"));
  fireEvent.click(
    [...container.querySelectorAll(".lineMenu button")].find((el) =>
      el.textContent?.includes(sub.name),
    )!,
  );
  click("Salvar");
  const plan = save.fixtures.find((f) => f.plan)!.plan!;
  expect(plan.bench![0]).toBe(first);
  expect(plan.selected[0]).toBe(sub.id);
  expect(new Set(plan.selected).size).toBe(11);
});

import { MatchReport } from "../src/MatchReport";
import { advance } from "../src/game";
import { act } from "@testing-library/react";
function reportGame() {
  const g = newGame("Clube A", 89);
  for (let i = 0; i < 6; i++) advance(g);
  return { g, m: g.results.find((m) => m.a === 0 || m.b === 0)! };
}
test("relógio não antecipa gols e abre Notas ao apito final", () => {
  vi.useFakeTimers();
  try {
    const { g, m } = reportGame();
    render(<MatchReport g={g} m={m} live />);
    expect(screen.getByLabelText("Placar").textContent).toBe("0 - 0");
    expect(screen.queryByText("Público")).toBeNull();
    click("Pausar");
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("0 Minutos")).toBeTruthy();
    click("Continuar");
    for (let i = 1; i <= 90; i++) {
      act(() => vi.advanceTimersByTime(1000));
      const goals = [0, 1].map(
        (side) =>
          m.events.filter((e) => e.side === side && e.goal && e.minute <= i)
            .length,
      );
      expect(screen.getByLabelText("Placar").textContent).toBe(
        goals.join(" - "),
      );
    }
    expect(screen.getByText("Público")).toBeTruthy();
    click("Resumo");
    click("Rever partida");
    expect(screen.getByLabelText("Placar").textContent).toBe("0 - 0");
    click("Ver Resultado");
    expect(screen.getByLabelText("Placar").textContent).toBe(
      m.score.join(" - "),
    );
  } finally {
    vi.useRealTimers();
  }
});
test("relatório histórico mostra titulares e filtra os lados no campo", () => {
  const { g, m } = reportGame();
  const { container } = render(<MatchReport g={g} m={m} live={false} />);
  expect(screen.getByText("Posse de Bola")).toBeTruthy();
  click("Escalações");
  expect(container.querySelectorAll(".shirt")).toHaveLength(22);
  fireEvent.click(screen.getByLabelText("Fora"));
  expect(container.querySelectorAll(".shirt")).toHaveLength(11);
  click("Resumo");
  expect(screen.getByText("FIM DE JOGO")).toBeTruthy();
});
test("desempate só revela o vencedor depois da última cobrança", () => {
  vi.useFakeTimers();
  try {
    const { g, m } = reportGame();
    m.shootout = [
      { name: "A", side: 0, scored: true },
      { name: "B", side: 1, scored: false },
    ];
    m.pens = [1, 0];
    render(<MatchReport g={g} m={m} live />);
    for (let i = 0; i < 91; i++) act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("PÊNALTIS")).toBeTruthy();
    expect(screen.queryByText("Público")).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByText("Pênaltis · 1 - 0")).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});

test("partida antiga recupera autoria de gol e cartão sem inventar posições", () => {
  const { g, m } = reportGame();
  delete m.positionsAtStart;
  m.ratings[0] = [{ name: "João Silva", n: 7 }];
  m.events = [
    {
      minute: 1,
      side: 0,
      goal: true,
      text: "GOL! Cruzamento · João Silva balança a rede!",
    },
    {
      minute: 4,
      side: 0,
      goal: false,
      text: "Cartão amarelo para João Silva.",
    },
  ];
  const { container } = render(<MatchReport g={g} m={m} live={false} />);
  expect(container.querySelector(".cardYellow")).not.toBeNull();
  expect(screen.getByText("⚽ 1")).toBeTruthy();
  click("Escalações");
  expect(container.querySelector(".missingPlan")).not.toBeNull();
});

import { App } from "../src/App";
import { load } from "../src/storage";
test("Próximo jogo abre o relatório automaticamente e o último relatório volta pelo atalho", async () => {
  vi.useFakeTimers();
  try {
    const g = newGame("Prova", 147);
    const app = render(<App initial={g} />);
    click("Próximo jogo ▶");
    expect(screen.getByText("AO VIVO!")).toBeTruthy();
    for (let j = 0; j < 90; j++) act(() => vi.advanceTimersByTime(1000));
    expect(
      screen.getByRole("region", { name: "Relatório da partida" }),
    ).toBeTruthy();
    const result = screen.getByLabelText("Placar").textContent;
    const saved = await load();
    expect(saved?.pendingReport).toBe(7);
    app.unmount();
    render(<App initial={saved!} />);
    expect(screen.getByText("Relatório da partida")).toBeTruthy();
    click("Continuar");
    expect((await load())?.pendingReport).toBeUndefined();
    click("Último relatório");
    expect(screen.getByLabelText("Placar").textContent).toBe(result);
    expect(screen.getByText("Relatório da partida")).toBeTruthy();
    click("Notas");
    expect(screen.getByText("Posse de Bola")).toBeTruthy();
    click("Relatório");
    expect(screen.getByText("Relatório da partida")).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});

import { App } from "../src/App";
import { load } from "../src/storage";
test("primeiro acesso vazio, criação persistente e cancelamento seguro", async () => {
  await import("fake-indexeddb/auto");
  localStorage.clear();
  const view = render(<App initial={null} />);
  expect(await load()).toBeNull();
  expect((screen.getByText("Criar clube") as HTMLButtonElement).disabled).toBe(
    true,
  );
  fireEvent.change(screen.getByLabelText("Nome do clube"), {
    target: { value: "  União Azul  " },
  });
  fireEvent.change(screen.getByLabelText("Seu nome de dirigente"), {
    target: { value: "Ana" },
  });
  expect((screen.getByText("Criar clube") as HTMLButtonElement).disabled).toBe(
    true,
  );
  fireEvent.change(screen.getByLabelText("Estado do clube"), {
    target: { value: "RS" },
  });
  fireEvent.click(screen.getByText("Criar clube"));
  await screen.findByTitle("Opções e carreira", {}, { timeout: 4000 });
  const saved = await load();
  expect(saved?.clubs[0].name).toBe("União Azul");
  expect(saved?.clubs[0].uf).toBe("RS");
  expect(saved?.clubs.length).toBe(1350);
  expect(saved?.owner).toBe("Ana");
  view.unmount();
  render(<App initial={saved} />);
  fireEvent.click(screen.getByTitle("Opções e carreira"));
  fireEvent.click(screen.getByText("Nova carreira"));
  expect(
    (screen.getByLabelText("Nome do clube") as HTMLInputElement).value,
  ).toBe("");
  fireEvent.click(screen.getByText("Cancelar"));
  expect((await load())?.clubs[0].name).toBe("União Azul");
});

test("a sede define o estadual e as cinco tabelas podem ser consultadas", () => {
  const g = newGame("Azul", 92, "AM");
  render(<App initial={g} />);
  fireEvent.click(screen.getByText("Série D"));
  const select = screen.getByLabelText("Divisão") as HTMLSelectElement;
  expect(select.options.length).toBe(5);
  fireEvent.change(select, { target: { value: "4" } });
  expect(
    (screen.getByLabelText("Grupo") as HTMLSelectElement).options.length,
  ).toBe(128);
  fireEvent.click(screen.getAllByText("Copas e estaduais")[0]);
  const cups = screen.getByLabelText("Competição") as HTMLSelectElement;
  expect(cups.options.length).toBe(29);
  expect(cups.value).toBe("Estadual AM");
  fireEvent.change(cups, { target: { value: "Copa de Juniores" } });
  expect(cups.value).toBe("Copa de Juniores");
});
test("tela de clubes: elenco, oferta com resposta e transferência", () => {
  const { container } = render(
    <Harness
      setup={(n) => {
        n.cash = 10000000;
      }}
    />,
  );
  click("Clubes");
  fireEvent.click(container.querySelector(".clubList button")!);
  const rows = container.querySelectorAll(".squad tbody tr");
  expect(rows.length).toBeGreaterThanOrEqual(12);
  fireEvent.click(rows[0].querySelector("button")!);
  const input = screen.getByLabelText("Valor da oferta") as HTMLInputElement;
  fireEvent.change(input, { target: { value: "100" } });
  click("Fazer oferta");
  expect(container.querySelector(".answer.refuse")?.textContent).toMatch(
    /recusou/,
  );
  const before = save.clubs[0].players.length;
  expect(before).toBe(save.clubs[0].players.length);
  fireEvent.change(input, { target: { value: "4000000" } });
  click("Fazer oferta");
  expect(container.querySelector(".answer.accept")?.textContent).toMatch(
    /aceitou/,
  );
  expect(save.clubs[0].players.length).toBe(before + 1);
  expect(save.cash).toBe(6000000);
});
test("proposta recebida pode ser aceita pela tela de clubes", () => {
  let id = 0;
  const { container } = render(
    <Harness
      setup={(n) => {
        id = n.clubs[0].players[0].id;
        n.proposals = [{ club: 1, player: id, price: 90000, end: n.day + 3 }];
      }}
    />,
  );
  click("Clubes");
  expect(container.querySelector(".incoming")?.textContent).toMatch(/90\.000/);
  click("Aceitar (taxa de 4%)");
  expect(save.clubs[0].players.some((q) => q.id === id)).toBe(false);
  expect(save.clubs[1].players.some((q) => q.id === id)).toBe(true);
  expect(save.proposals).toHaveLength(0);
});
