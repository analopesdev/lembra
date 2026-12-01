import { useEffect, useState } from "react";
import type { Container } from "@/data/container";

import { getContainer } from "@/data/container";
import type { TodaySummary } from "@/data/repositories/cards";
import { dayStatuses, habitView } from "@/domain/habit/day-activity";
import { defaultParams } from "@/domain/scheduling";
import { composeSession } from "@/domain/session/compose";
import { DEFAULT_DAILY_MINUTES, DEFAULT_NEW_CARDS_PER_DAY } from "@/domain/settings/settings";
import { studyDayOf } from "@/domain/study-day/study-day";
import type { Collection } from "@/domain/types";

import { buildTodayModel } from "./buildModel";
import type { TodayModel, WeekDay } from "./model";

const RETENTION_TARGET_PCT = 90;

const EMPTY: TodayModel = {
  userName: "",
  dayPlanned: 0,
  dayDone: 0,
  avatarSeed: "",
  memoryRetained: 0,
  memoryRatio: 0,
  streakDays: null,
  retentionPct: null,
  retentionTargetPct: RETENTION_TARGET_PCT,
  week: [],
  dueCount: 0,
  sessionMinutes: DEFAULT_DAILY_MINUTES,
  caughtUpInDays: null,
  collections: [],
  exam: null,
};

const WEEK_KEYS: WeekDay["key"][] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

type Habit = {
  streakDays: number;
  freezesLeft: number;
  week: readonly WeekDay[];
  dayPlanned: number;
  dayDone: number;
};

async function loadHabit(c: Container, timeZone: string, offWeekdays: readonly number[]): Promise<Habit> {
  const [plans, reviews] = await Promise.all([c.studyDays.listPlans(), c.cards.listAllReviews()]);
  const today = studyDayOf(c.now(), timeZone);
  const view = habitView(dayStatuses(plans, reviews, timeZone), today, offWeekdays);
  const planned = plans.find((p) => p.day === today)?.cardIds ?? [];
  const reviewed = new Set(reviews.filter((r) => studyDayOf(r.at, timeZone) === today).map((r) => r.cardId));
  return {
    dayPlanned: planned.length,
    dayDone: planned.filter((id) => reviewed.has(id)).length,
    streakDays: view.streak,
    freezesLeft: view.freezesLeftThisWeek,
    week: view.week.map((status, i) => ({ key: WEEK_KEYS[i]!, status })),
  };
}

export function useTodayModel(): TodayModel & { freezesLeft: number | null } {
  const [model, setModel] = useState<TodayModel>(EMPTY);
  const [habit, setHabit] = useState<Habit | null>(null);
  useEffect(() => {
    let cancelled = false;
    const offs: (() => void)[] = [];
    void getContainer().then((c) => {
      const { cards, collections, settings, now } = c;
      if (cancelled) return;
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      let offWeekdays: readonly number[] = [];
      let planned = "";
      const refreshHabit = () => {
        void loadHabit(c, timeZone, offWeekdays)
          .then((h) => {
            if (!cancelled) setHabit(h);
          })
          .catch(() => undefined);
      };
      const planToday = (s: TodaySummary, sessionMinutes: number, newCardsLeftToday: number) => {
        const day = studyDayOf(now(), timeZone);
        if (planned === day) return;
        planned = day;
        const ids = composeSession({
          rows: s.dueRows,
          now: now(),
          timeZone,
          minutes: sessionMinutes,
          params: defaultParams(),
          newCardsLeftToday,
        });
        void c.studyDays
          .ensurePlan(day, ids, now())
          .then(refreshHabit)
          .catch(() => undefined);
      };
      let summary: TodaySummary | null = null;
      let list: readonly Collection[] | null = null;
      let minutes: number | undefined;
      let newCards = DEFAULT_NEW_CARDS_PER_DAY;
      let avatarSeed = "";
      const publish = () => {
        if (!summary || !list || minutes === undefined) return;
        planToday(summary, minutes, newCards);
        setModel(
          buildTodayModel({
            summary,
            collections: list,
            now: now(),
            timeZone,
            sessionMinutes: minutes,
            newCardsLeftToday: newCards,
            avatarSeed,
            retentionTargetPct: RETENTION_TARGET_PCT,
          }),
        );
      };
      offs.push(
        cards.watchToday(now()).subscribe((s) => {
          summary = s;
          publish();
          refreshHabit();
        }),
        collections.watchAll().subscribe((c) => {
          list = c;
          publish();
        }),
        settings.watch().subscribe((v) => {
          minutes = v?.dailyMinutes ?? DEFAULT_DAILY_MINUTES;
          newCards = v?.newCardsPerDay ?? DEFAULT_NEW_CARDS_PER_DAY;
          avatarSeed = v?.avatarSeed ?? "";
          offWeekdays = v?.offWeekdays ?? [];
          publish();
          refreshHabit();
        }),
      );
    });
    return () => {
      cancelled = true;
      for (const off of offs) off();
    };
  }, []);
  return habit ? { ...model, ...habit } : { ...model, freezesLeft: null };
}
