import type { DayPlan } from "@/domain/habit/day-activity";

export interface StudyDaysRepository {
  ensurePlan(day: string, cardIds: readonly string[], at: Date): Promise<void>;
  listPlans(): Promise<readonly DayPlan[]>;
}
