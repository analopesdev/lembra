import { dayStatuses, habitView } from "../day-activity";

const TZ = "America/Sao_Paulo";
const at = (iso: string) => new Date(iso);
const burst = (day: string, n: number, everySec: number, prefix = "c") =>
  Array.from({ length: n }, (_, i) => ({
    cardId: `${prefix}${i}`,
    at: new Date(new Date(`${day}T12:00:00-03:00`).getTime() + i * everySec * 1000),
  }));

describe("dayStatuses (RN-04)", () => {
  it("80% do plano feito é dia válido", () => {
    const plans = [{ day: "2026-03-09", cardIds: ["a", "b", "c", "d", "e"] }];
    const reviews = ["a", "b", "c", "d"].map((cardId, i) => ({
      cardId,
      at: at(`2026-03-09T10:0${i}:00-03:00`),
    }));
    expect(dayStatuses(plans, reviews, TZ)).toEqual({ "2026-03-09": "valid" });
  });

  it("menos de 80% do plano e pouco esforço é inválido", () => {
    const plans = [{ day: "2026-03-09", cardIds: ["a", "b", "c", "d", "e"] }];
    const reviews = [{ cardId: "a", at: at("2026-03-09T10:00:00-03:00") }];
    expect(dayStatuses(plans, reviews, TZ)["2026-03-09"]).toBe("invalid");
  });

  it("3 minutos com 10 respostas vale mesmo sem plano", () => {
    expect(dayStatuses([], burst("2026-03-09", 10, 20), TZ)["2026-03-09"]).toBe("valid");
  });

  it("pausas longas não contam como tempo ativo", () => {
    expect(dayStatuses([], burst("2026-03-09", 10, 600), TZ)["2026-03-09"]).toBe("neutral");
  });

  it("plano vazio e sem estudo é neutro", () => {
    expect(dayStatuses([{ day: "2026-03-09", cardIds: [] }], [], TZ)).toEqual({ "2026-03-09": "neutral" });
  });

  it("resposta antes das 4h conta no dia anterior (RN-13)", () => {
    const reviews = [{ cardId: "a", at: at("2026-03-10T03:30:00-03:00") }];
    const plans = [{ day: "2026-03-09", cardIds: ["a"] }];
    expect(dayStatuses(plans, reviews, TZ)).toEqual({ "2026-03-09": "valid" });
  });
});

describe("habitView", () => {
  it("monta a semana com cumpridos, protegido e hoje", () => {
    const days = { "2026-03-09": "valid", "2026-03-11": "valid" } as const;
    const view = habitView(days, "2026-03-12", []);
    expect(view.streak).toBe(2);
    expect(view.freezesLeftThisWeek).toBe(1);
    expect(view.week).toEqual(["done", "frozen", "done", "today", "pending", "pending", "pending"]);
  });

  it("folga planejada aparece protegida e não gasta congelamento", () => {
    const days = { "2026-03-09": "valid", "2026-03-11": "valid" } as const;
    const view = habitView(days, "2026-03-12", [2]);
    expect(view.freezesLeftThisWeek).toBe(2);
    expect(view.week[1]).toBe("frozen");
  });

  it("sem histórico tudo fica pendente", () => {
    expect(habitView({}, "2026-03-12", []).week).toEqual([
      "pending",
      "pending",
      "pending",
      "today",
      "pending",
      "pending",
      "pending",
    ]);
  });
});
