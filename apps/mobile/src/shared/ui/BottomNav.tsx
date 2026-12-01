import type { LucideIcon } from "lucide-react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { useGlassNav } from "@/shared/lib/glassNav";

import { Icon } from "./Icon";
import { space } from "./theme";
import { Text } from "./Text";
import { useTheme, useThemeName } from "./useTheme";

export interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
}

type Props = {
  items: readonly NavItem[]; // 4 itens: o botão "+" fica no centro
  active: string;
  onSelect: (key: string) => void;
  onAdd: () => void;
  addLabel: string;
};

function TabIcon({ on, children }: { on: boolean; children: React.ReactNode }) {
  const [progress] = useState(() => new Animated.Value(on ? 1 : 0));
  useEffect(() => {
    Animated.spring(progress, {
      toValue: on ? 1 : 0,
      useNativeDriver: true,
      speed: 20,
      bounciness: 14,
    }).start();
  }, [on, progress]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) },
          { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

function AddButton({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  const [pressed] = useState(() => new Animated.Value(0));
  const move = (to: number) =>
    Animated.spring(pressed, { toValue: to, useNativeDriver: true, speed: 24, bounciness: 12 }).start();
  return (
    <Animated.View
      style={{
        transform: [
          { scale: pressed.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] }) },
          { rotate: pressed.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "90deg"] }) },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={() => move(1)}
        onPressOut={() => move(0)}
        style={[styles.add, { boxShadow: t.buttonShadow }]}
      >
        <LinearGradient
          colors={[t.buttonStart, t.button]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={[StyleSheet.absoluteFill, styles.addFill]}
        />
        <Icon icon={Plus} size={24} color="onButton" />
      </Pressable>
    </Animated.View>
  );
}

/** Barra flutuante de 68 px: aba ativa em pílula `tint` com ícone + rótulo; "+" central em `button`. */
export function BottomNav({ items, active, onSelect, onAdd, addLabel }: Props) {
  const t = useTheme();
  const glass = useGlassNav();
  const dark = useThemeName() === "escuro";
  const half = Math.ceil(items.length / 2);
  const render = (item: NavItem) => {
    const on = item.key === active;
    return (
      <Pressable
        key={item.key}
        accessibilityRole="tab"
        accessibilityLabel={item.label}
        accessibilityState={{ selected: on }}
        onPress={() => onSelect(item.key)}
        style={[styles.tab, on && { backgroundColor: t.tint }]}
      >
        <TabIcon on={on}>
          <Icon icon={item.icon} size={22} color={on ? "onTint" : "textMuted"} />
        </TabIcon>
        {on ? (
          <Text variant="label" tone="onTint">
            {item.label}
          </Text>
        ) : null}
      </Pressable>
    );
  };
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        glass ? { borderColor: t.border } : { backgroundColor: t.surface, borderColor: t.border },
      ]}
    >
      {glass ? (
        <BlurView
          intensity={60}
          tint={dark ? "dark" : "light"}
          style={[StyleSheet.absoluteFill, styles.glass]}
        />
      ) : null}
      {items.slice(0, half).map(render)}
      <AddButton label={addLabel} onPress={onAdd} />
      {items.slice(half).map(render)}
    </View>
  );
}

const styles = StyleSheet.create({
  addFill: { borderRadius: 26 },
  glass: { borderRadius: 34 },
  bar: {
    position: "absolute",
    left: space.lg,
    right: space.lg,
    bottom: space["2xl"],
    height: 68,
    borderRadius: 34,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  tab: {
    minHeight: 44,
    minWidth: 44,
    borderRadius: 26,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  add: { width: 52, height: 52, borderRadius: 26, alignItems: "center", justifyContent: "center" },
});
