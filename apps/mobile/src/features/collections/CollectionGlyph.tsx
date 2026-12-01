import type { Colors } from "@/shared/ui";
import { Glyph, LembraIcon, LEMBRA_ICONS } from "@/shared/ui";
import type { LembraIconName } from "@/shared/ui";

import { resolveCollectionIcon } from "./icons";

type Props = { name: string; size?: number; color?: keyof Colors | string };

export function CollectionGlyph({ name, size, color }: Props) {
  if (name in LEMBRA_ICONS) return <LembraIcon name={name as LembraIconName} size={size} color={color} />;
  return <Glyph name={resolveCollectionIcon(name)} size={size} color={color} />;
}
