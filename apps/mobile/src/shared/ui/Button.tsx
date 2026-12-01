import { LinearGradient } from "expo-linear-gradient";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
} from "react-native";

import { fonts, space } from "./theme";
import { Text } from "./Text";
import { useTheme } from "./useTheme";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success" | "spark";

type Props = {
  label: string;
  subtitle?: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  accessibilityLabel?: string;
};

const PING_MS = 600;
const PING_SIZE = 26;

export function Button({
  label,
  subtitle,
  onPress,
  variant = "primary",
  disabled,
  loading,
  leading,
  trailing,
  accessibilityLabel,
}: Props) {
  const t = useTheme();
  const inactive = disabled || loading;
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [ping] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const running = useRef<Animated.CompositeAnimation | null>(null);

  const gradients = {
    primary: { colors: [t.buttonStart, t.button] as const, shadow: t.buttonShadow },
    success: { colors: [t.success, t.successDeep] as const, shadow: t.successShadow },
    spark: { colors: [t.spark, t.sparkDeep] as const, shadow: t.sparkShadow },
  };
  const gradient =
    variant === "primary" || variant === "success" || variant === "spark" ? gradients[variant] : null;
  const tone =
    variant === "danger"
      ? "onDanger"
      : variant === "ghost"
        ? "link"
        : variant === "secondary"
          ? "text"
          : "onButton";

  const spring = (to: number) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 28, bounciness: 10 }).start();

  const pressIn = (e: GestureResponderEvent) => {
    spring(0.965);
    if (!gradient) return;
    setPoint({ x: e?.nativeEvent?.locationX ?? 0, y: e?.nativeEvent?.locationY ?? 0 });
    running.current?.stop();
    ping.setValue(0);
    running.current = Animated.timing(ping, {
      toValue: 1,
      duration: PING_MS,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: true,
    });
    running.current.start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: !!inactive, busy: !!loading }}
        disabled={inactive}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={() => spring(1)}
        style={[
          styles.base,
          variant === "secondary" && {
            backgroundColor: t.surface,
            borderColor: t.border,
            borderWidth: 1.5,
            boxShadow: t.shadowSm,
          },
          variant === "danger" && { backgroundColor: t.danger },
          variant === "ghost" && styles.ghost,
          gradient && !inactive && { boxShadow: gradient.shadow },
          inactive && styles.inactive,
        ]}
      >
        {gradient ? (
          <LinearGradient
            colors={gradient.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[StyleSheet.absoluteFill, styles.fill]}
          />
        ) : null}
        {gradient && point ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.ping,
              {
                borderColor: t.spark,
                left: point.x - PING_SIZE / 2,
                top: point.y - PING_SIZE / 2,
                opacity: ping.interpolate({ inputRange: [0, 1], outputRange: [0.85, 0] }),
                transform: [{ scale: ping.interpolate({ inputRange: [0, 1], outputRange: [0.25, 7] }) }],
              },
            ]}
          />
        ) : null}
        <View style={styles.row}>
          {loading ? <ActivityIndicator color={t[tone]} /> : leading}
          {subtitle === undefined ? (
            <Text tone={tone} style={styles.label}>
              {label}
            </Text>
          ) : (
            <View style={styles.twoLines}>
              <Text tone={tone} numberOfLines={1} style={styles.label}>
                {label}
              </Text>
              <Text variant="legenda" tone={tone} style={styles.subtitle}>
                {subtitle}
              </Text>
            </View>
          )}
          {trailing}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  twoLines: { flex: 1 },
  subtitle: { opacity: 0.85, fontWeight: "600", fontSize: 12.5 },
  base: {
    minHeight: 52,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: space.xl,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  fill: { borderRadius: 16 },
  ghost: { minHeight: 44, paddingVertical: space.md },
  inactive: { opacity: 0.5 },
  ping: {
    position: "absolute",
    width: PING_SIZE,
    height: PING_SIZE,
    borderRadius: PING_SIZE / 2,
    borderWidth: 2.5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "stretch",
    justifyContent: "center",
  },
  label: { fontFamily: fonts.display.semibold, fontSize: 17, lineHeight: 22, letterSpacing: 0.2 },
});
