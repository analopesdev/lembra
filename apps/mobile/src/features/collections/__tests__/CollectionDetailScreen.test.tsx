import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { InMemoryStudyDaysRepository } from "@/data/repositories/study-days.memory";
import { InMemoryCardsRepository } from "@/data/repositories/cards.memory";
import { makeCard } from "@/data/repositories/cards.contract";
import { InMemoryCollectionsRepository } from "@/data/repositories/collections.memory";
import { InMemorySettingsRepository } from "@/data/repositories/settings.memory";
import { makeCollection } from "@/data/repositories/collections.contract";
import { defaultParams } from "@/domain/scheduling";
import "@/shared/i18n";

import { CardsScreen } from "../CardsScreen";
import { CollectionDetailScreen } from "../CollectionDetailScreen";

const mockState: {
  cards: InMemoryCardsRepository | null;
  collections: InMemoryCollectionsRepository | null;
  settings: InMemorySettingsRepository | null;
} = {
  cards: null,
  collections: null,
  settings: null,
};
const mockStudyDays = () => new InMemoryStudyDaysRepository();
jest.mock("@/data/container", () => ({
  getContainer: () =>
    Promise.resolve({
      cards: mockState.cards,
      collections: mockState.collections,
      settings: mockState.settings,
      studyDays: mockStudyDays(),
      now: () => new Date("2026-03-10T13:00:00Z"),
    }),
}));

let seq = 0;
async function setup(cardCount: number) {
  const deps = {
    clock: () => new Date("2026-03-10T13:00:00Z"),
    newId: () => `o-${seq++}`,
    fsrs: defaultParams(),
  };
  const cards = new InMemoryCardsRepository(deps);
  const collections = new InMemoryCollectionsRepository(deps);
  mockState.cards = cards;
  mockState.collections = collections;
  mockState.settings = new InMemorySettingsRepository(deps);
  await collections.save(makeCollection(1, { id: "col-1", name: "Anatomia I", examDay: "2026-03-22" }));
  await cards.saveMany(
    Array.from({ length: cardCount }, (_, i) =>
      makeCard(i + 1, { front: `Pergunta ${i + 1}`, createdAt: new Date(Date.UTC(2026, 0, 1) + i * 1000) }),
    ),
  );
  return { cards, collections };
}

const handlers = () => ({
  onBack: jest.fn(),
  onEdit: jest.fn(),
  onNewCard: jest.fn(),
  onStudy: jest.fn(),
  onSeeAll: jest.fn(),
  onOpenCard: jest.fn(),
});

describe("CollectionDetailScreen", () => {
  it("mostra a coleção, os dias para a prova e só os quatro cards mais novos", async () => {
    await setup(6);
    await render(<CollectionDetailScreen collectionId="col-1" {...handlers()} />);
    expect(await screen.findByText("Anatomia I")).toBeTruthy();
    expect(screen.getByText("12")).toBeTruthy();
    await screen.findByText("Pergunta 6");
    const order = screen.getAllByText(/^Pergunta \d$/).map((n) => n.props.children);
    expect(order).toEqual(["Pergunta 6", "Pergunta 5", "Pergunta 4", "Pergunta 3"]);
  });

  it("ações: estudar, ver todos, novo card, editar e abrir um card", async () => {
    await setup(1);
    const h = handlers();
    await render(<CollectionDetailScreen collectionId="col-1" {...h} />);
    await screen.findByText("Pergunta 1");
    await fireEvent.press(screen.getByRole("button", { name: "Estudar Anatomia I" }));
    await fireEvent.press(screen.getByRole("link", { name: /^Ver todos/ }));
    await fireEvent.press(screen.getByRole("button", { name: "Novo card" }));
    await fireEvent.press(screen.getByRole("button", { name: "Editar" }));
    await fireEvent.press(screen.getByRole("button", { name: "Pergunta 1" }));
    for (const fn of [h.onStudy, h.onSeeAll, h.onNewCard, h.onEdit]) expect(fn).toHaveBeenCalledTimes(1);
    expect(h.onOpenCard).toHaveBeenCalledWith(makeCard(1).id);
  });

  it("coleção sem cards mostra o aviso", async () => {
    await setup(0);
    await render(<CollectionDetailScreen collectionId="col-1" {...handlers()} />);
    expect(await screen.findByText("Nenhum card nesta coleção.")).toBeTruthy();
  });
});

const cardsProps = { collectionId: "col-1", onBack: jest.fn(), onNewCard: jest.fn(), onOpenCard: jest.fn() };

describe("CardsScreen", () => {
  it("pagina: 30 por vez e 'Carregar mais' traz o resto", async () => {
    await setup(35);
    await render(<CardsScreen {...cardsProps} />);
    await screen.findByText("Pergunta 35");
    expect(screen.getAllByText(/^Pergunta \d+$/)).toHaveLength(30);
    await act(async () => fireEvent.press(screen.getByRole("button", { name: "Carregar mais" })));
    await waitFor(() => expect(screen.getAllByText(/^Pergunta \d+$/)).toHaveLength(35));
  });

  it("filtra por vencidos e rascunhos e marca suspensos", async () => {
    const { cards } = await setup(2);
    await cards.save(makeCard(1, { front: "Pergunta 1", status: "suspended" }));
    await cards.save(makeCard(3, { front: "Pergunta 3", status: "draft" }));
    await render(<CardsScreen {...cardsProps} />);
    expect(await screen.findByText("Suspenso")).toBeTruthy();
    await fireEvent.press(screen.getByRole("radio", { name: "Rascunhos · 1" }));
    expect(screen.getByText("Pergunta 3")).toBeTruthy();
    expect(screen.queryByText("Pergunta 2")).toBeNull();
    await fireEvent.press(screen.getByRole("radio", { name: "Dominados · 0" }));
    expect(screen.getByText("Nenhum card nesta coleção.")).toBeTruthy();
  });
});
