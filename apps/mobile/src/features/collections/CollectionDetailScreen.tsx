import { useTodayModel } from "@/features/today";

import { CollectionDetailView, PREVIEW_ROWS } from "./CollectionDetailView";
import { useCollectionCards } from "./useCollectionCards";

type Props = {
  collectionId: string;
  onBack: () => void;
  onEdit: () => void;
  onNewCard: () => void;
  onStudy: () => void;
  onSeeAll: () => void;
  onOpenCard: (id: string) => void;
};

export function CollectionDetailScreen({ collectionId, ...handlers }: Props) {
  const model = useTodayModel();
  const { collection, rows, examDaysLeft } = useCollectionCards(collectionId, PREVIEW_ROWS);
  if (!collection) return null;
  const stats = model.collections.find((x) => x.id === collectionId);
  return (
    <CollectionDetailView
      name={collection.name}
      readinessPct={Math.round((stats?.progress ?? 0) * 100)}
      targetPct={model.retentionTargetPct}
      examDaysLeft={examDaysLeft}
      dueCount={stats?.dueToday ?? 0}
      cardCount={stats?.cardCount ?? rows.length}
      rows={rows}
      {...handlers}
    />
  );
}
