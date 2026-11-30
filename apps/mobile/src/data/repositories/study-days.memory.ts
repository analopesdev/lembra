import type { DayPlan } from "@/domain/habit/day-activity";

import type { StudyDaysRepository } from "./study-days";

export class InMemoryStudyDaysRepository implements StudyDaysRepository {
  private readonly plans = new Map<string, DayPlan>();

  async ensurePlan(day: string, cardIds: readonly string[]): Promise<void> {
    if (!this.plans.has(day)) this.plans.set(day, { day, cardIds: [...cardIds] });
  }

  async listPlans(): Promise<readonly DayPlan[]> {
    return [...this.plans.values()];
  }
}
