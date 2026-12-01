import { View } from "react-native";
import { SvgXml } from "react-native-svg";

import { LEMBRA_ICONS, type LembraIconName } from "./lembraIcons";
import { useTheme, type Colors } from "./useTheme";

type Props = { name: LembraIconName; size?: number; color?: keyof Colors | string; stroke?: number };

export function LembraIcon({ name, size = 22, color = "text", stroke = 2 }: Props) {
  const t = useTheme();
  const xml = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${LEMBRA_ICONS[name]}</svg>`;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <SvgXml xml={xml} width={size} height={size} color={t[color as keyof Colors] ?? color} />
    </View>
  );
}
