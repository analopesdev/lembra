import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import type { CollectionCard } from "@/features/today";
import { Button, Card, Stagger, StatTile, Text } from "@/shared/ui";
import { fonts, space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import { CollectionGlyph } from "./CollectionGlyph";
import { toneColors } from "./icons";

type Props = {
  collections: readonly CollectionCard[];
  onOpen: (id: string) => void;
  onCreate: () => void;
};

export function CollectionsListView({ collections, onOpen, onCreate }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const totalDue = collections.reduce((n, c) => n + c.dueToday, 0);
  const totalCards = collections.reduce((n, c) => n + c.cardCount, 0);
  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Stagger>
        <Text accessibilityRole="header" style={styles.title}>
          {tr("collection.listTitle")}
        </Text>
        {collections.length === 0 ? (
          <View style={styles.empty}>
            <Text variant="subtitulo">{tr("collection.empty")}</Text>
            <Text variant="corpo" tone="textMuted" style={styles.center}>
              {tr("collection.emptyText")}
            </Text>
            <Button label={tr("collection.newTitle")} onPress={onCreate} />
          </View>
        ) : (
          <View style={styles.stats}>
            <StatTile value={collections.length} label={tr("collection.statCollections")} />
            <StatTile value={totalDue} label={tr("collection.statDue")} />
            <StatTile value={totalCards} label={tr("collection.statCards")} />
          </View>
        )}
        {collections.map((c) => {
          const tone = toneColors(c.tone, t);
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`${c.name}, ${tr("collection.detail.cardsDue", { count: c.dueToday })}`}
              onPress={() => onOpen(c.id)}
              style={styles.item}
            >
              <Card padded={false} style={styles.row}>
                <View style={[styles.rowIcon, { backgroundColor: tone.bg }]}>
                  <CollectionGlyph name={c.icon} size={26} color={tone.fg} />
                </View>
                <View style={styles.flex}>
                  <Text variant="subtitulo" style={styles.name}>
                    {c.name}
                  </Text>
                  <Text variant="label" tone="textMuted">
                    {`${tr("collection.detail.cardsDue", { count: c.dueToday })} · ${tr("collection.cardsCount", { count: c.cardCount })}`}
                  </Text>
                </View>
                {c.examDaysLeft !== null && c.examDaysLeft >= 0 ? (
                  <View style={[styles.pill, { backgroundColor: t.successTint }]}>
                    <Text variant="legenda" tone="success" style={styles.pillText}>
                      {tr("collection.examShort", { count: c.examDaysLeft })}
                    </Text>
                  </View>
                ) : null}
              </Card>
            </Pressable>
          );
        })}
      </Stagger>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: 110, gap: space.lg },
  flex: { flex: 1 },
  title: { fontFamily: fonts.display.semibold, fontSize: 21, lineHeight: 27 },
  empty: { gap: space.md, alignItems: "stretch", paddingTop: space["3xl"] },
  center: { textAlign: "center" },
  stats: { flexDirection: "row", gap: space.sm },
  item: { marginBottom: -6 },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, padding: 15 },
  rowIcon: { width: 48, height: 48, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 15 },
  pill: { borderRadius: 99, paddingHorizontal: 11, paddingVertical: 5 },
  pillText: { fontWeight: "800" },
});
