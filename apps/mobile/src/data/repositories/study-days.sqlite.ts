import type { DayPlan } from "@/domain/habit/day-activity";
import type { AppDb } from "../db/client";
import { studyDays } from "../db/schema";
import type { StudyDaysRepository } from "./study-days";

export class SqliteStudyDaysRepository implements StudyDaysRepository {
  constructor(private readonly db: AppDb) {}

  async ensurePlan(day: string, cardIds: readonly string[], at: Date): Promise<void> {
    await this.db
      .insert(studyDays)
      .values({ day, plannedIds: [...cardIds], createdAt: at })
      .onConflictDoNothing({ target: studyDays.day });
  }

  async listPlans(): Promise<readonly DayPlan[]> {
    const rows = await this.db.select().from(studyDays);
    return rows.map((r) => ({ day: r.day, cardIds: r.plannedIds }));
  }
}
