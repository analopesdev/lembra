import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import type { CollectionIconName, CollectionTone } from "@/domain/types";
import { Button, Input, KeyboardScroll, LembraIcon, ScreenHeader, Stagger, Text } from "@/shared/ui";
import { fonts, space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import { CollectionGlyph } from "./CollectionGlyph";
import { ICON_CHOICES, toneColors } from "./icons";

type Props = {
  name: string;
  onName: (v: string) => void;
  icon: CollectionIconName;
  tone: CollectionTone;
  onIcon: (icon: CollectionIconName, tone: CollectionTone) => void;
  exam: string;
  onExam: (v: string) => void;
  examDaysLeft: number | null;
  nameError?: string;
  examError?: string;
  busy?: boolean;
  title?: string;
  submitLabel?: string;
  onSubmit: () => void;
  onBack: () => void;
  onDelete?: () => void;
};

export function NewCollectionView(p: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const tone = toneColors(p.tone, t);
  const examLine =
    p.examDaysLeft === null
      ? tr("collection.noExam")
      : p.examDaysLeft === 0
        ? tr("collection.examToday")
        : tr("collection.examIn", { count: p.examDaysLeft });
  return (
    <View style={[styles.screen, { backgroundColor: t.background }]}>
      <KeyboardScroll style={styles.flex} contentContainerStyle={styles.content}>
        <Stagger>
          <ScreenHeader
            title={p.title ?? tr("collection.newTitle")}
            backLabel={tr("collection.back")}
            onBack={p.onBack}
          />
          <View style={[styles.preview, { borderColor: t.border, boxShadow: t.shadowSm }]}>
            <LinearGradient
              colors={[t.tint, t.surface]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.previewIcon, { backgroundColor: t.surface }]}>
              <CollectionGlyph name={p.icon} size={26} color={tone.fg} />
            </View>
            <View style={styles.flex}>
              <Text numberOfLines={1} style={styles.previewName}>
                {p.name.trim() === "" ? tr("collection.namePlaceholder") : p.name}
              </Text>
              <Text variant="label" tone="textMuted">
                {examLine}
              </Text>
            </View>
          </View>
          <Input
            label={tr("collection.name")}
            value={p.name}
            onChangeText={p.onName}
            placeholder={tr("collection.namePlaceholder")}
            error={p.nameError}
            maxLength={80}
          />
          <View style={styles.group}>
            <Text variant="label">{tr("collection.icon")}</Text>
            <View accessibilityRole="radiogroup" style={styles.icons}>
              {ICON_CHOICES.map((choice) => {
                const on = choice.icon === p.icon;
                return (
                  <Pressable
                    key={choice.icon}
                    accessibilityRole="radio"
                    accessibilityLabel={tr(`collection.icons.${choice.icon}`)}
                    accessibilityState={{ selected: on }}
                    onPress={() => p.onIcon(choice.icon, choice.tone)}
                    style={[
                      styles.iconOption,
                      { backgroundColor: on ? t.tint : t.surface, borderColor: on ? t.button : t.border },
                    ]}
                  >
                    <LembraIcon name={choice.icon} size={22} />
                  </Pressable>
                );
              })}
            </View>
          </View>
          <Input
            label={tr("collection.exam")}
            value={p.exam}
            onChangeText={p.onExam}
            placeholder={tr("collection.examPlaceholder")}
            keyboardType="number-pad"
            error={p.examError}
          />
          <View
            style={[
              styles.info,
              { backgroundColor: t.surface, borderColor: t.border, boxShadow: t.shadowSm },
            ]}
          >
            <LembraIcon name="target" size={20} color="link" />
            <Text variant="label" tone="textMuted" style={styles.flex}>
              {tr("collection.examHint")}
            </Text>
          </View>
          {p.onDelete ? (
            <Button label={tr("collection.delete.action")} variant="ghost" onPress={p.onDelete} />
          ) : null}
        </Stagger>
      </KeyboardScroll>
      <View style={styles.footer}>
        <Button label={p.submitLabel ?? tr("collection.create")} onPress={p.onSubmit} loading={p.busy} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: space.lg, gap: 18 },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: 26 },
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: space.lg,
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden",
  },
  previewIcon: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  previewName: { fontFamily: fonts.display.semibold, fontSize: 17, lineHeight: 22 },
  group: { gap: space.sm },
  icons: { flexDirection: "row", gap: space.sm },
  iconOption: {
    flex: 1,
    minHeight: 52,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 13,
    paddingHorizontal: 15,
    borderRadius: 22,
    borderWidth: 1,
  },
});
