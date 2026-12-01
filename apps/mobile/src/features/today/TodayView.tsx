import { LinearGradient } from "expo-linear-gradient";
import { Play } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { CollectionGlyph, toneColors } from "@/features/collections";
import { Avatar, Button, Card, Icon, LembraIcon, Memo, Num, Ring, Stagger, Text } from "@/shared/ui";
import { fonts, space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import type { CollectionCard, TodayModel } from "./model";

type Props = {
  model: TodayModel;
  onStartSession?: () => void;
  onSeeCollections?: () => void;
  onOpenCollection?: (id: string) => void;
  onOpenProfile?: () => void;
};

const SHOWN = 3;

function CollectionRow({ item, onPress }: { item: CollectionCard; onPress: () => void }) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const tone = toneColors(item.tone, t);
  const pct = Math.round(Math.min(1, Math.max(0, item.progress)) * 100);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${tr("today.dueToday", { count: item.dueToday })}`}
      onPress={onPress}
    >
      <Card style={styles.row} padded={false}>
        <View style={[styles.rowIcon, { backgroundColor: tone.bg }]}>
          <CollectionGlyph name={item.icon} size={22} color={tone.fg} />
        </View>
        <View style={styles.flex}>
          <Text variant="subtitulo">{item.name}</Text>
          <Text variant="label" tone="textMuted">
            {tr("today.dueToday", { count: item.dueToday })}
          </Text>
        </View>
        <Num size={16} tone={pct >= 70 ? "success" : "textMuted"}>
          {`${pct}%`}
        </Num>
      </Card>
    </Pressable>
  );
}

export function TodayView({
  model,
  onStartSession,
  onSeeCollections,
  onOpenCollection,
  onOpenProfile,
}: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const empty = model.dueCount === 0;
  const left = Math.max(0, model.dayPlanned - model.dayDone);
  const ratio = model.dayPlanned === 0 ? (empty ? 1 : 0) : model.dayDone / model.dayPlanned;
  const pct = Math.round(ratio * 100);
  const caughtUp =
    model.caughtUpInDays === null
      ? tr("today.allCaughtUp")
      : tr("today.caughtUpIn", { days: model.caughtUpInDays });
  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Stagger>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.greeting} accessibilityRole="header">
              {model.userName === ""
                ? tr("today.greetingGuest")
                : tr("today.greeting", { name: model.userName })}
            </Text>
            <Text variant="label" tone="textMuted">
              {tr("today.subtitle")}
            </Text>
          </View>
          {model.streakDays !== null ? (
            <View
              accessible
              accessibilityLabel={tr("today.streakDays", { count: model.streakDays })}
              style={[styles.flame, { backgroundColor: t.spark, boxShadow: t.sparkShadow }]}
            >
              <LembraIcon name="flame" size={16} color="onHero" />
              <Num size={14} tone="onHero">
                {model.streakDays}
              </Num>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tr("tabs.profile")}
            onPress={onOpenProfile}
          >
            <Avatar seed={model.avatarSeed} size={40} />
          </Pressable>
        </View>

        <Card style={styles.goal} padded={false}>
          <LinearGradient
            colors={[t.tint, t.surface]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, styles.goalFill]}
          />
          <Ring value={ratio} accessibilityLabel={tr("today.goalLabel", { pct })}>
            <Num size={22}>{`${pct}%`}</Num>
          </Ring>
          <View style={styles.flex}>
            <Text style={styles.goalTitle}>{tr("today.goal")}</Text>
            <Text variant="label" tone="textMuted">
              {left > 0 ? tr("today.goalLeft", { count: left }) : empty ? caughtUp : tr("today.goalDone")}
            </Text>
          </View>
        </Card>

        <Button
          label={tr("today.startSession")}
          subtitle={
            empty
              ? caughtUp
              : tr("today.sessionLine", { count: model.dueCount, minutes: model.sessionMinutes })
          }
          onPress={onStartSession}
          disabled={empty}
          trailing={<Icon icon={Play} size={18} color="onButton" filled />}
        />

        <View style={styles.memo}>
          <Memo size={64} />
          <View
            style={[
              styles.bubble,
              { backgroundColor: t.surface, borderColor: t.border, boxShadow: t.shadowSm },
            ]}
          >
            <View style={[styles.tail, { backgroundColor: t.surface, borderColor: t.border }]} />
            <Text variant="subtitulo" style={styles.bubbleText}>
              {empty ? tr("today.memoDone") : tr("today.memo")}
            </Text>
          </View>
        </View>

        {model.collections.length > 0 ? (
          <View style={styles.sectionHead}>
            <Text style={styles.section} accessibilityRole="header">
              {tr("today.collections")}
            </Text>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={tr("today.seeAll")}
              onPress={onSeeCollections}
              hitSlop={12}
            >
              <Text variant="label" tone="link" style={styles.seeAll}>
                {tr("today.seeAll")}
              </Text>
            </Pressable>
          </View>
        ) : null}
        {model.collections.slice(0, SHOWN).map((c) => (
          <CollectionRow key={c.id} item={c} onPress={() => onOpenCollection?.(c.id)} />
        ))}
      </Stagger>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: 110, gap: 18 },
  flex: { flex: 1 },
  goalFill: { borderRadius: 22 },
  tail: {
    position: "absolute",
    left: 28,
    bottom: -9,
    width: 16,
    height: 16,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    transform: [{ rotate: "45deg" }],
  },
  header: { flexDirection: "row", alignItems: "center", gap: space.md },
  greeting: { fontFamily: fonts.display.semibold, fontSize: 24, lineHeight: 30 },
  flame: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 99,
  },
  goal: { flexDirection: "row", alignItems: "center", gap: space.lg, padding: space.xl },
  goalTitle: { fontFamily: fonts.display.semibold, fontSize: 18, lineHeight: 24 },
  memo: { flexDirection: "row", alignItems: "center", gap: space.md },
  bubble: { flex: 1, borderWidth: 1.5, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 15 },
  bubbleText: { fontSize: 15 },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  section: { fontFamily: fonts.display.semibold, fontSize: 17, lineHeight: 22 },
  seeAll: { fontWeight: "800" },
  row: { flexDirection: "row", alignItems: "center", gap: space.md, padding: 14 },
  rowIcon: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
});
