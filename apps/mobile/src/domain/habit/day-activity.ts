import { addDays, isoWeekday, studyDayOf, type StudyDay } from "../study-day/study-day";
import { computeStreak, FREEZES_PER_WEEK } from "./streak";
import { dayStatus, type DayStatus } from "./valid-day";

export const MAX_GAP_SECONDS = 60;
export const IDLE_GAP_SECONDS = 300;

export interface DayPlan {
  readonly day: StudyDay;
  readonly cardIds: readonly string[];
}

export interface AnsweredReview {
  readonly cardId: string;
  readonly at: Date;
}

export function dayStatuses(
  plans: readonly DayPlan[],
  reviews: readonly AnsweredReview[],
  timeZone: string,
): Record<StudyDay, DayStatus> {
  const byDay = new Map<StudyDay, AnsweredReview[]>();
  for (const r of reviews) {
    const day = studyDayOf(r.at, timeZone);
    const list = byDay.get(day);
    if (list) list.push(r);
    else byDay.set(day, [r]);
  }
  const planByDay = new Map(plans.map((p) => [p.day, p.cardIds]));
  const days = new Set<StudyDay>([...planByDay.keys(), ...byDay.keys()]);
  const out: Record<StudyDay, DayStatus> = {};
  for (const day of days) {
    const list = [...(byDay.get(day) ?? [])].sort((a, b) => a.at.getTime() - b.at.getTime());
    let activeSeconds = 0;
    for (let i = 1; i < list.length; i++) {
      const gap = (list[i]!.at.getTime() - list[i - 1]!.at.getTime()) / 1000;
      if (gap > 0 && gap <= IDLE_GAP_SECONDS) activeSeconds += Math.min(gap, MAX_GAP_SECONDS);
    }
    const planned = planByDay.get(day) ?? [];
    const reviewed = new Set(list.map((r) => r.cardId));
    out[day] = dayStatus({
      planned: planned.length,
      plannedDone: planned.filter((id) => reviewed.has(id)).length,
      answered: list.length,
      activeSeconds,
    });
  }
  return out;
}

export type WeekMark = "done" | "frozen" | "today" | "pending";

export interface HabitView {
  readonly streak: number;
  readonly freezesLeftThisWeek: number;
  readonly week: readonly WeekMark[];
}

export function habitView(
  days: Readonly<Record<StudyDay, DayStatus>>,
  today: StudyDay,
  offWeekdays: readonly number[],
): HabitView {
  const { streak, freezesLeftThisWeek } = computeStreak({ days, today, offWeekdays });
  const monday = addDays(today, -(isoWeekday(today) - 1));
  const first = Object.keys(days).sort()[0];
  let freezes = FREEZES_PER_WEEK;
  const week: WeekMark[] = [];
  for (let i = 0; i < 7; i++) {
    const day = addDays(monday, i);
    const status = days[day];
    if (status === "valid") week.push("done");
    else if (day === today) week.push("today");
    else if (day > today || first === undefined || day < first || status === "neutral") week.push("pending");
    else if (offWeekdays.includes(isoWeekday(day))) week.push("frozen");
    else if (freezes > 0) {
      freezes--;
      week.push("frozen");
    } else week.push("pending");
  }
  return { streak, freezesLeftThisWeek, week };
}
