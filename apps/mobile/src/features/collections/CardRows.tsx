import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import { Card, Tag, Text } from "@/shared/ui";
import { useTheme, type Colors } from "@/shared/ui/useTheme";

import type { CardListRow } from "./useCollectionCards";

const DOT: Record<CardListRow["kind"], { dot: keyof Colors; bg: keyof Colors; fg: keyof Colors }> = {
  due: { dot: "button", bg: "tint", fg: "onTint" },
  learning: { dot: "onCollection3", bg: "collection3", fg: "onCollection3" },
  mastered: { dot: "success", bg: "successTint", fg: "success" },
  draft: { dot: "textMuted", bg: "surfaceMuted", fg: "textMuted" },
};

export function CardRows({
  rows,
  pills,
  onOpen,
}: {
  rows: readonly CardListRow[];
  pills?: boolean;
  onOpen: (id: string) => void;
}) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <Card padded={false} style={styles.group}>
      {rows.map((r, i) => {
        const look = DOT[r.kind];
        return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityLabel={r.front}
            onPress={() => onOpen(r.id)}
            style={[styles.row, i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: t.border }]}
          >
            <View style={[styles.dot, { backgroundColor: t[look.dot] }]} />
            <Text numberOfLines={pills ? 2 : 1} style={styles.front}>
              {r.front}
            </Text>
            {r.suspended ? <Tag label={tr("collection.detail.suspended")} /> : null}
            {pills ? (
              <View style={[styles.pill, { backgroundColor: t[look.bg] }]}>
                <Text
                  variant="legenda"
                  tone={look.fg === "success" ? "success" : "textMuted"}
                  style={[styles.pillText, { color: t[look.fg] }]}
                >
                  {r.due}
                </Text>
              </View>
            ) : (
              <Text variant="legenda" tone="textMuted" style={styles.pillText}>
                {r.due}
              </Text>
            )}
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  group: { overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 15,
    minHeight: 46,
  },
  dot: { width: 9, height: 9, borderRadius: 99 },
  front: { flex: 1, fontSize: 14, fontWeight: "600" },
  pill: { borderRadius: 99, paddingHorizontal: 11, paddingVertical: 5 },
  pillText: { fontWeight: "800" },
});
