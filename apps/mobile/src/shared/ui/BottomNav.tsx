import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

import { useGlassNav } from "@/shared/lib/glassNav";

import { Icon } from "./Icon";
import { LembraIcon } from "./LembraIcon";
import type { LembraIconName } from "./lembraIcons";
import { Text } from "./Text";
import { useTheme, useThemeName } from "./useTheme";

export interface NavItem {
  key: string;
  label: string;
  icon: LembraIconName;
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
        style={styles.tab}
      >
        <TabIcon on={on}>
          <LembraIcon name={item.icon} size={24} color={on ? "link" : "textMuted"} />
        </TabIcon>
        <Text variant="legenda" tone={on ? "link" : "textMuted"} style={styles.tabLabel}>
          {item.label}
        </Text>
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
  addFill: { borderRadius: 20 },
  glass: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 84,
    borderTopWidth: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-around",
    paddingHorizontal: 14,
    paddingTop: 10,
  },
  tab: { minHeight: 48, minWidth: 64, alignItems: "center", gap: 3, paddingVertical: 4 },
  tabLabel: { fontWeight: "700" },
  add: {
    width: 56,
    height: 56,
    borderRadius: 20,
    marginTop: -26,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
