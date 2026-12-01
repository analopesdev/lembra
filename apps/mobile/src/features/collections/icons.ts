import { contrastOf } from "@/domain/collection/color";
import type { CollectionTone } from "@/domain/types";
import { GLYPH_INK, type Colors } from "@/shared/ui";

export const ICON_CHOICES = [
  { icon: "bone", tone: "tint" },
  { icon: "heart", tone: "collection2" },
  { icon: "flask", tone: "collection3" },
  { icon: "brain", tone: "tint" },
  { icon: "book", tone: "collection2" },
] as const;
export const DEFAULT_COLLECTION_ICON = ICON_CHOICES[0].icon;
export const DEFAULT_COLLECTION_TONE: CollectionTone = ICON_CHOICES[0].tone;

const LEGACY_ICONS: Record<string, string> = {
  help: "lightbulb",
  chart: "trophy",
  copy: "book",
};

const LEGACY_TONES: Record<string, { bg: keyof Colors; fg: keyof Colors }> = {
  tint: { bg: "tint", fg: "onTint" },
  collection2: { bg: "collection2", fg: "onCollection2" },
  collection3: { bg: "collection3", fg: "onCollection3" },
};

export function resolveCollectionIcon(name: string): string {
  return LEGACY_ICONS[name] ?? name;
}

export function toneColors(tone: CollectionTone, theme: Colors): { bg: string; fg: string; well: string } {
  const legacy = LEGACY_TONES[tone];
  if (legacy) return { bg: theme[legacy.bg], fg: theme[legacy.fg], well: theme.surface };
  const dark = contrastOf(tone) === "dark";
  return {
    bg: tone,
    fg: GLYPH_INK[dark ? "dark" : "light"],
    well: dark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.25)",
  };
}
