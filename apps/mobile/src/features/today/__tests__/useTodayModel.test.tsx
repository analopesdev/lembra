import { render, screen, waitFor } from "@testing-library/react-native";
import { Text } from "react-native";

import { makeCard } from "@/data/repositories/cards.contract";
import { InMemoryCardsRepository } from "@/data/repositories/cards.memory";
import { InMemoryCollectionsRepository } from "@/data/repositories/collections.memory";
import { InMemorySettingsRepository } from "@/data/repositories/settings.memory";
import { InMemoryStudyDaysRepository } from "@/data/repositories/study-days.memory";
import { defaultParams } from "@/domain/scheduling";
import { defaultSettings } from "@/domain/settings/settings";

import { useTodayModel } from "../useTodayModel";

const mockState: Record<string, unknown> = {};
jest.mock("@/data/container", () => ({ getContainer: () => Promise.resolve(mockState) }));

const NOW = new Date("2026-03-10T15:00:00Z");

function Probe() {
  const m = useTodayModel();
  return <Text>{`${m.streakDays ?? "-"}/${m.freezesLeft ?? "-"}/${m.week.length}`}</Text>;
}

describe("useTodayModel: sequência", () => {
  it("grava o plano do dia uma vez e preenche sequência, folgas livres e semana", async () => {
    let n = 0;
    const deps = { clock: () => NOW, newId: () => `o-${n++}`, fsrs: defaultParams() };
    const cards = new InMemoryCardsRepository(deps);
    const settings = new InMemorySettingsRepository(deps);
    const studyDays = new InMemoryStudyDaysRepository();
    await settings.save(defaultSettings(NOW));
    await cards.save(makeCard(1, { createdAt: NOW }));
    Object.assign(mockState, {
      cards,
      collections: new InMemoryCollectionsRepository(deps),
      settings,
      studyDays,
      now: () => NOW,
    });

    await render(<Probe />);

    await waitFor(() => expect(screen.getByText(/^0\/\d\/7$/)).toBeTruthy());
    const plans = await studyDays.listPlans();
    expect(plans).toHaveLength(1);
    expect(plans[0]?.cardIds).toEqual([makeCard(1).id]);
  });
});
