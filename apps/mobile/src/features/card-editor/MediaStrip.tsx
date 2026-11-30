import { Image as ImageIcon, Mic, X } from "lucide-react-native";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { ContentDoc } from "@/domain/card/content";
import { Icon, Text } from "@/shared/ui";
import { radius, space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

export type MediaInfo = { uri: string; bytes: number };

type Props = {
  doc: ContentDoc | null;
  media: Record<string, MediaInfo>;
  onRemove: (mediaId: string) => void;
};

export function MediaStrip({ doc, media, onRemove }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const items = (doc?.content ?? []).flatMap((b) =>
    b.type === "image" || b.type === "audio" || b.type === "video"
      ? [{ id: b.attrs.mediaId, kind: b.type }]
      : [],
  );
  if (items.length === 0) return null;
  return (
    <View style={styles.list}>
      {items.map((item) => {
        const image = item.kind === "image";
        const name = image ? tr("card.tools.image") : tr("card.tools.audio");
        const info = media[item.id];
        return (
          <View key={item.id} style={[styles.item, { borderColor: t.border, backgroundColor: t.background }]}>
            {image && info ? (
              <Image source={{ uri: info.uri }} style={styles.thumb} accessibilityLabel={name} />
            ) : (
              <View style={[styles.thumb, styles.center, { backgroundColor: t.tint }]}>
                <Icon icon={image ? ImageIcon : Mic} size={22} color="onTint" />
              </View>
            )}
            <View style={styles.text}>
              <Text variant="label" style={styles.name}>
                {name}
              </Text>
              {info ? (
                <Text variant="legenda" tone="textMuted">
                  {tr("card.tools.size", { count: Math.max(1, Math.round(info.bytes / 1024)) })}
                </Text>
              ) : null}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={tr("card.tools.remove", { name })}
              hitSlop={8}
              onPress={() => onRemove(item.id)}
              style={[styles.remove, { backgroundColor: t.surfaceMuted }]}
            >
              <Icon icon={X} size={16} color="textMuted" />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm, paddingHorizontal: space.md, paddingBottom: space.md },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 10,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  thumb: { width: 52, height: 52, borderRadius: radius.sm },
  center: { alignItems: "center", justifyContent: "center" },
  text: { flex: 1, gap: 2 },
  name: { fontWeight: "700" },
  remove: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
