import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Button, Icon, IconButton, ScreenHeader, Stagger, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import { CardRows } from "./CardRows";
import { useCollectionCards, type CardListRow } from "./useCollectionCards";

const PAGE = 30;
const FILTERS = ["all", "due", "mastered", "draft"] as const;
type Filter = (typeof FILTERS)[number];

const matches: Record<Filter, (r: CardListRow) => boolean> = {
  all: () => true,
  due: (r) => r.dueNow,
  mastered: (r) => r.kind === "mastered",
  draft: (r) => r.kind === "draft",
};

type Props = {
  collectionId: string;
  onBack: () => void;
  onNewCard: () => void;
  onOpenCard: (id: string) => void;
};

export function CardsScreen({ collectionId, onBack, onNewCard, onOpenCard }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [limit, setLimit] = useState(PAGE);
  const [filter, setFilter] = useState<Filter>("all");
  const { collection, rows, hasMore } = useCollectionCards(collectionId, limit);
  if (!collection) return null;
  const shown = rows.filter(matches[filter]);
  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Stagger>
        <ScreenHeader
          title={tr("collection.cards.title", { name: collection.name })}
          backLabel={tr("collection.back")}
          onBack={onBack}
          right={
            <IconButton label={tr("collection.detail.newCard")} onPress={onNewCard}>
              <Icon icon={Plus} size={20} />
            </IconButton>
          }
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {FILTERS.map((f) => {
            const on = f === filter;
            const label = `${tr(`collection.cards.${f}`)} · ${rows.filter(matches[f]).length}`;
            return (
              <Pressable
                key={f}
                accessibilityRole="radio"
                accessibilityLabel={label}
                accessibilityState={{ selected: on }}
                onPress={() => setFilter(f)}
                style={[
                  styles.chip,
                  { backgroundColor: on ? t.primary : t.surface, borderColor: on ? t.primary : t.border },
                ]}
              >
                <Text variant="label" tone={on ? "onPrimary" : "text"} style={styles.chipText}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        {shown.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="corpo" tone="textMuted">
              {tr("collection.detail.noCards")}
            </Text>
          </View>
        ) : (
          <CardRows rows={shown} pills onOpen={onOpenCard} />
        )}
        {hasMore ? (
          <Button
            label={tr("common.loadMore")}
            variant="secondary"
            onPress={() => setLimit((n) => n + PAGE)}
          />
        ) : null}
        <Button label={`+ ${tr("collection.detail.newCard")}`} variant="secondary" onPress={onNewCard} />
      </Stagger>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: 30, gap: 14 },
  chips: { gap: 7, paddingBottom: 2 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5 },
  chipText: { fontWeight: "700" },
  empty: { alignItems: "center", paddingVertical: space.xl },
});
