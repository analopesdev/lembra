import { ChevronLeft } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { Icon } from "./Icon";
import { fonts } from "./theme";
import { Text } from "./Text";
import { useTheme } from "./useTheme";

export function IconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress?: () => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: t.surface, borderColor: t.border, boxShadow: t.shadowSm },
        pressed && styles.pressed,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function ScreenHeader({
  title,
  backLabel,
  onBack,
  right,
}: {
  title: string;
  backLabel: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      <IconButton label={backLabel} onPress={onBack}>
        <Icon icon={ChevronLeft} size={20} strokeWidth={2.2} />
      </IconButton>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      {right ?? <View style={styles.spacer} />}
    </View>
  );
}

export function StatTile({
  value,
  label,
  highlight,
}: {
  value: string | number;
  label: string;
  highlight?: boolean;
}) {
  const t = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: t.surface, borderColor: t.border, boxShadow: t.shadowSm }]}>
      <Text tone={highlight ? "success" : "text"} style={styles.tileValue}>
        {value}
      </Text>
      <Text variant="legenda" tone="textMuted" style={styles.tileLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { transform: [{ scale: 0.88 }] },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  title: { flex: 1, textAlign: "center", fontFamily: fonts.display.semibold, fontSize: 21, lineHeight: 27 },
  spacer: { width: 40 },
  tile: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 14, gap: 3 },
  tileValue: { fontFamily: fonts.display.semibold, fontSize: 26, lineHeight: 30 },
  tileLabel: { fontWeight: "700" },
});
