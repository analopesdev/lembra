import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import "@/shared/i18n";
import { Text } from "react-native";

import TabsLayout from "../app/(tabs)/_layout";
import Colecoes from "../app/(tabs)/colecoes";
import Today from "../app/(tabs)/index";
import Progresso from "../app/(tabs)/progresso";
import Quizzes from "../app/(tabs)/quizzes";

jest.mock("@/data/container", () => {
  const { InMemoryCardsRepository } = jest.requireActual("@/data/repositories/cards.memory");
  const { InMemoryCollectionsRepository } = jest.requireActual("@/data/repositories/collections.memory");
  const { InMemorySettingsRepository } = jest.requireActual("@/data/repositories/settings.memory");
  const { InMemoryStudyDaysRepository } = jest.requireActual("@/data/repositories/study-days.memory");
  const { defaultSettings } = jest.requireActual("@/domain/settings/settings");
  const { defaultParams } = jest.requireActual("@/domain/scheduling");
  const now = () => new Date("2026-03-10T10:00:00Z");
  let state: unknown;
  const build = (firstRun: boolean) => {
    const deps = { clock: now, newId: () => Math.random().toString(36), fsrs: defaultParams() };
    const settings = new InMemorySettingsRepository(deps);
    if (!firstRun) void settings.save(defaultSettings(now()));
    state = {
      cards: new InMemoryCardsRepository(deps),
      collections: new InMemoryCollectionsRepository(deps),
      settings,
      studyDays: new InMemoryStudyDaysRepository(),
      now,
    };
  };
  build(false);
  return { getContainer: () => Promise.resolve(state), __reset: build };
});

const resetContainer = (firstRun: boolean) => jest.requireMock("@/data/container").__reset(firstRun);
beforeEach(() => resetContainer(false));

const routes = {
  apresentacao: () => <Text>Tela de apresentação</Text>,
  "(tabs)/_layout": TabsLayout,
  "(tabs)/index": Today,
  "(tabs)/quizzes": Quizzes,
  "(tabs)/colecoes": Colecoes,
  "(tabs)/progresso": Progresso,
};

describe("navegação", () => {
  it("abre em Hoje e mostra a barra do design com as 3 abas e o botão Adicionar", async () => {
    await renderRouter(routes);
    expect(await screen.findByText("Meta do dia")).toBeTruthy();
    for (const name of ["Hoje", "Coleções", "Perfil"]) {
      expect(screen.getByRole("tab", { name })).toBeTruthy();
    }
    expect(screen.getByRole("tab", { name: "Hoje" }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByRole("button", { name: "Adicionar material" })).toBeTruthy();
  });

  it("troca de aba pela barra", async () => {
    await renderRouter(routes);
    await fireEvent.press(await screen.findByRole("tab", { name: "Coleções" }));
    expect(await screen.findByText("Nenhuma coleção ainda")).toBeTruthy();
    expect(screen.getByRole("tab", { name: "Coleções" }).props.accessibilityState.selected).toBe(true);
  });

  it("o botão + abre a folha Adicionar com as opções de IA em Em breve (flag desligada)", async () => {
    await renderRouter(routes);
    await fireEvent.press(await screen.findByRole("button", { name: "Adicionar material" }));
    expect(await screen.findByText("O que vamos adicionar?")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Criar card" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar PDF ou documento, Em breve" })).toBeTruthy();
  });

  it("na primeira abertura (sem configurações) leva para a Apresentação", async () => {
    resetContainer(true);
    await renderRouter(routes);
    expect(await screen.findByText("Tela de apresentação")).toBeTruthy();
  });
});
