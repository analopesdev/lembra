import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { getContainer } from "@/data/container";
import type { CardListPage } from "@/data/repositories/cards";
import { diffDays, studyDayOf } from "@/domain/study-day/study-day";
import type { Collection } from "@/domain/types";

import { cardRowKind, dueLabel, type CardRowKind } from "./cardRow";

export interface CardListRow {
  readonly id: string;
  readonly front: string;
  readonly kind: CardRowKind | "draft";
  readonly due: string;
  readonly dueNow: boolean;
  readonly suspended: boolean;
}

export function useCollectionCards(collectionId: string, limit: number) {
  const { t } = useTranslation();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [page, setPage] = useState<CardListPage>({ items: [], hasMore: false });
  const [today, setToday] = useState<string | null>(null);
  const [dues, setDues] = useState<ReadonlyMap<string, Date>>(new Map());

  useEffect(() => {
    let cancelled = false;
    const offs: (() => void)[] = [];
    void getContainer().then((c) => {
      if (cancelled) return;
      setToday(studyDayOf(c.now(), Intl.DateTimeFormat().resolvedOptions().timeZone));
      offs.push(
        c.collections
          .watchAll()
          .subscribe((list) => setCollection(list.find((x) => x.id === collectionId) ?? null)),
        c.cards.watchCards({ collectionId, limit }).subscribe(setPage),
      );
    });
    return () => {
      cancelled = true;
      for (const off of offs) off();
    };
  }, [collectionId, limit]);

  useEffect(() => {
    let cancelled = false;
    void getContainer().then(async (c) => {
      const states = await Promise.all(page.items.map((card) => c.cards.getState(card.id)));
      if (cancelled) return;
      setDues(
        new Map(page.items.flatMap((card, i) => (states[i] ? [[card.id, states[i].due] as const] : []))),
      );
    });
    return () => {
      cancelled = true;
    };
  }, [page]);

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const rows: CardListRow[] = page.items.map((c) => {
    const due = dues.get(c.id);
    const untilDue = due && today ? diffDays(today, studyDayOf(due, timeZone)) : 0;
    const draft = c.status === "draft";
    return {
      id: c.id,
      front: c.front,
      kind: draft ? "draft" : cardRowKind(untilDue),
      due: draft ? t("collection.detail.draft") : dueLabel(untilDue, t("collection.detail.dueToday")),
      dueNow: !draft && untilDue <= 0,
      suspended: c.status === "suspended",
    };
  });

  const examDays = collection?.examDay && today ? diffDays(today, collection.examDay) : null;

  return {
    collection,
    rows,
    hasMore: page.hasMore,
    examDaysLeft: examDays !== null && examDays >= 0 ? examDays : null,
  };
}
