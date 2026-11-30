import { ChevronDown, ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import type { ContentDoc } from "@/domain/card/content";
import { CollectionGlyph } from "@/features/collections";
import type { CardKind, Collection, Importance } from "@/domain/types";
import { Button, Icon, Input, KeyboardScroll, Sheet, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { MediaStrip, type MediaInfo } from "./MediaStrip";
import { RichEditor } from "./RichEditor";
import type { RichValue } from "./richTypes";
import { useTheme } from "@/shared/ui/useTheme";

type Props = {
  editorsReady: boolean;
  editorKey: number;
  frontInit: { doc: ContentDoc | null; text: string };
  backInit: { doc: ContentDoc | null; text: string };
  onFrontRich: (v: RichValue) => void;
  onBackRich: (v: RichValue) => void;
  frontDoc: ContentDoc | null;
  backDoc: ContentDoc | null;
  media: Record<string, MediaInfo>;
  onFrontImage: () => void;
  onFrontAudio: () => void;
  onBackImage: () => void;
  onBackAudio: () => void;
  onRemoveMedia: (side: "front" | "back", mediaId: string) => void;
  kind: CardKind;
  onKind: (v: CardKind) => void;
  front: string;
  onFront: (v: string) => void;
  back: string;
  onBack: (v: string) => void;
  collections: readonly Collection[];
  collectionId: string | null;
  onCollection: (id: string) => void;
  importance: Importance;
  onImportance: (v: Importance) => void;
  errors: { front?: string; back?: string; collection?: string };
  savedNotice: boolean;
  busy?: boolean;
  onSave: () => void;
  onSaveAndNew: () => void;
  onClose: () => void;
  title?: string;
  edit?: { suspended: boolean; onToggleSuspend: () => void; onDelete: () => void };
};

const TYPES = ["basic", "reversed", "cloze", "type"] as const;
const LEVELS: Importance[] = [1, 2, 3];

export function NewCardView(p: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [picking, setPicking] = useState(false);
  const selected = p.collections.find((c) => c.id === p.collectionId);
  return (
    <View style={[styles.screen, { backgroundColor: t.background }]}>
      <KeyboardScroll style={styles.flex} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tr("collection.back")}
            onPress={p.onClose}
            style={[styles.back, { borderColor: t.border, backgroundColor: t.surface }]}
          >
            <Icon icon={ChevronLeft} size={20} strokeWidth={2.2} />
          </Pressable>
          <Text variant="titulo" accessibilityRole="header" style={styles.title}>
            {p.title ?? tr("card.newTitle")}
          </Text>
          <View style={styles.spacer} />
        </View>

        <View style={styles.group}>
          <Text variant="label">{tr("card.type")}</Text>
          <View accessibilityRole="radiogroup" style={styles.row}>
            {TYPES.map((type) => {
              const on = type === p.kind;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityLabel={tr(`card.types.${type}`)}
                  accessibilityState={{ selected: on }}
                  onPress={() => p.onKind(type)}
                  style={[
                    styles.chip,
                    { backgroundColor: on ? t.primary : t.surface, borderColor: on ? t.primary : t.border },
                  ]}
                >
                  <Text variant="label" tone={on ? "onPrimary" : "text"} style={styles.chipText}>
                    {tr(`card.types.${type}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text variant="legenda" tone="textMuted">
            {tr(`card.typeHints.${p.kind}`)}
          </Text>
        </View>

        {p.kind === "cloze" ? (
          <Input
            label={tr("card.clozeFront")}
            value={p.front}
            onChangeText={p.onFront}
            minLines={4}
            hint={tr("card.clozeHint", { example: "{{musculocutâneo}}" })}
            error={p.errors.front}
          />
        ) : p.editorsReady ? (
          <>
            <RichEditor
              key={`front-${p.editorKey}`}
              label={tr("card.front")}
              initialDoc={p.frontInit.doc}
              initialText={p.frontInit.text}
              onChange={p.onFrontRich}
              error={p.errors.front}
              minHeight={110}
              onImage={p.onFrontImage}
              onAudio={p.onFrontAudio}
              attachments={
                <MediaStrip
                  doc={p.frontDoc}
                  media={p.media}
                  onRemove={(id) => p.onRemoveMedia("front", id)}
                />
              }
            />
            <RichEditor
              key={`back-${p.editorKey}`}
              label={tr("card.back")}
              initialDoc={p.backInit.doc}
              initialText={p.backInit.text}
              onChange={p.onBackRich}
              error={p.errors.back}
              minHeight={80}
              onImage={p.onBackImage}
              onAudio={p.onBackAudio}
              attachments={
                <MediaStrip doc={p.backDoc} media={p.media} onRemove={(id) => p.onRemoveMedia("back", id)} />
              }
            />
          </>
        ) : null}

        <View style={styles.group}>
          <Text variant="label">{tr("card.collection")}</Text>
          {p.collections.length === 0 ? (
            <Text variant="legenda" tone="textMuted">
              {tr("card.noCollection")}
            </Text>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${tr("card.collection")}: ${selected?.name ?? ""}`}
              onPress={() => setPicking(true)}
              style={[styles.select, { backgroundColor: t.surface, borderColor: t.border }]}
            >
              {selected ? <CollectionGlyph name={selected.icon} size={18} color="text" /> : null}
              <Text variant="corpo" style={styles.selectText}>
                {selected?.name ?? ""}
              </Text>
              <Icon icon={ChevronDown} size={18} color="textMuted" />
            </Pressable>
          )}
          {p.errors.collection ? (
            <Text variant="legenda" tone="danger" accessibilityRole="alert">
              {p.errors.collection}
            </Text>
          ) : null}
        </View>

        <Sheet visible={picking} onClose={() => setPicking(false)} closeLabel={tr("common.close")}>
          <Text variant="subtitulo">{tr("card.collection")}</Text>
          <View accessibilityRole="radiogroup" style={styles.pickList}>
            {p.collections.map((c) => {
              const on = c.id === p.collectionId;
              return (
                <Pressable
                  key={c.id}
                  accessibilityRole="radio"
                  accessibilityLabel={c.name}
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    p.onCollection(c.id);
                    setPicking(false);
                  }}
                  style={[
                    styles.pickRow,
                    { backgroundColor: on ? t.tint : t.surface, borderColor: on ? t.button : t.border },
                  ]}
                >
                  <CollectionGlyph name={c.icon} size={18} color={on ? "onTint" : "text"} />
                  <Text variant="corpo" tone={on ? "onTint" : "text"} style={styles.selectText}>
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Sheet>

        <View style={styles.group}>
          <View style={styles.labelRow}>
            <Text variant="label">{tr("card.importance")}</Text>
            <Text variant="legenda" tone="textMuted" style={styles.hint}>
              {tr("card.importanceHint")}
            </Text>
          </View>
          <View accessibilityRole="radiogroup" style={styles.row}>
            {LEVELS.map((level) => {
              const on = level === p.importance;
              return (
                <Pressable
                  key={level}
                  accessibilityRole="radio"
                  accessibilityLabel={tr(`card.levels.${level}`)}
                  accessibilityState={{ selected: on }}
                  onPress={() => p.onImportance(level)}
                  style={[
                    styles.chip,
                    { backgroundColor: on ? t.primary : t.surface, borderColor: on ? t.primary : t.border },
                  ]}
                >
                  <Text variant="label" tone={on ? "onPrimary" : "text"} style={styles.chipText}>
                    {tr(`card.levels.${level}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.flex} />
        {p.savedNotice ? (
          <Text variant="label" tone="success" accessibilityRole="alert" style={styles.notice}>
            {tr("card.saved")}
          </Text>
        ) : null}
        {p.edit ? (
          <>
            {p.edit.suspended ? (
              <Text variant="legenda" tone="textMuted" style={styles.notice}>
                {tr("card.suspendedNote")}
              </Text>
            ) : null}
            <Button
              label={p.edit.suspended ? tr("card.unsuspend") : tr("card.suspend")}
              variant="secondary"
              onPress={p.edit.onToggleSuspend}
              disabled={p.busy}
            />
            <Button
              label={tr("card.delete.confirm")}
              variant="danger"
              onPress={p.edit.onDelete}
              disabled={p.busy}
            />
          </>
        ) : null}
      </KeyboardScroll>
      <View style={[styles.footer, { borderTopColor: t.border, backgroundColor: t.background }]}>
        {p.edit ? null : (
          <Button
            label={tr("card.createAnother")}
            variant="secondary"
            onPress={p.onSaveAndNew}
            disabled={p.busy}
          />
        )}
        <View style={styles.flex}>
          <Button label={tr("card.saveCard")} onPress={p.onSave} loading={p.busy} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  select: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  selectText: { flex: 1 },
  pickList: { gap: space.sm },
  pickRow: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  content: { flexGrow: 1, paddingTop: 56, paddingHorizontal: space.xl, paddingBottom: 28, gap: 18 },
  flex: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", gap: space.md },
  back: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, textAlign: "center", fontSize: 20 },
  screen: { flex: 1 },
  spacer: { width: 40 },
  footer: {
    flexDirection: "row",
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: space.xl,
    borderTopWidth: 1,
  },
  group: { gap: space.sm },
  row: { flexDirection: "row", gap: 6 },
  wrapRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipText: { fontWeight: "700" },
  collectionChip: {
    minHeight: 44,
    borderRadius: 14,
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  hint: { fontWeight: "500" },
  notice: { textAlign: "center" },
});
