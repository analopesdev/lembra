import { Pencil, Play } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Button, Icon, IconButton, ScreenHeader, Stagger, StatTile, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import { CardRows } from "./CardRows";
import type { CardListRow } from "./useCollectionCards";

export const PREVIEW_ROWS = 4;

type Props = {
  name: string;
  readinessPct: number;
  targetPct: number;
  examDaysLeft: number | null;
  dueCount: number;
  cardCount: number;
  rows: readonly CardListRow[];
  onStudy: () => void;
  onSeeAll: () => void;
  onOpenCard: (id: string) => void;
  onNewCard: () => void;
  onEdit: () => void;
  onBack: () => void;
};

export function CollectionDetailView(p: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Stagger>
        <ScreenHeader
          title={p.name}
          backLabel={tr("collection.back")}
          onBack={p.onBack}
          right={
            <IconButton label={tr("common.edit")} onPress={p.onEdit}>
              <Icon icon={Pencil} size={18} />
            </IconButton>
          }
        />
        <View style={styles.stats}>
          <StatTile value={`${p.readinessPct}%`} label={tr("collection.detail.ready")} highlight />
          <StatTile value={`${p.targetPct}%`} label={tr("collection.detail.target")} />
          <StatTile value={p.examDaysLeft ?? "—"} label={tr("collection.detail.examDays")} />
        </View>
        <Button
          label={tr("collection.detail.study", { name: p.name })}
          subtitle={tr("collection.detail.ready_count", { count: p.dueCount })}
          onPress={p.onStudy}
          trailing={<Icon icon={Play} size={18} color="onButton" filled />}
        />
        <View style={styles.links}>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={tr("collection.detail.seeAll", { count: p.cardCount })}
            onPress={p.onSeeAll}
            hitSlop={12}
          >
            <Text variant="subtitulo" tone="link" style={styles.strong}>
              {tr("collection.detail.seeAll", { count: p.cardCount })}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tr("collection.detail.newCard")}
            onPress={p.onNewCard}
            hitSlop={12}
          >
            <Text variant="label" tone="link" style={styles.strong}>
              {`+ ${tr("collection.detail.newCard")}`}
            </Text>
          </Pressable>
        </View>
        {p.rows.length === 0 ? (
          <Text variant="corpo" tone="textMuted" style={styles.empty}>
            {tr("collection.detail.noCards")}
          </Text>
        ) : (
          <CardRows rows={p.rows.slice(0, PREVIEW_ROWS)} onOpen={p.onOpenCard} />
        )}
      </Stagger>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: 30, gap: space.lg },
  stats: { flexDirection: "row", gap: space.sm },
  links: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 2,
  },
  strong: { fontWeight: "800" },
  empty: { textAlign: "center", paddingVertical: space.xl },
});
