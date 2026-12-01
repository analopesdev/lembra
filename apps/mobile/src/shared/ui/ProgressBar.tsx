import { useEffect, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { easeOut } from "./motion";

import { radius } from "./theme";
import { useTheme, type Colors } from "./useTheme";

type Props = {
  value: number;
  fill?: keyof Colors | string;
  track?: keyof Colors;
  accessibilityLabel: string;
};

/** Barra de progresso de 6 px; `value` de 0 a 1 (fora disso é limitado). */
export function ProgressBar({ value, fill = "button", track = "surface", accessibilityLabel }: Props) {
  const t = useTheme();
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const [width] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = Animated.timing(width, {
      toValue: pct,
      duration: 1000,
      easing: easeOut,
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [width, pct]);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: pct }}
      style={[styles.track, { backgroundColor: t[track] }]}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            width: width.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] }),
            backgroundColor: t[fill as keyof Colors] ?? fill,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: radius.pill, overflow: "hidden" },
  fill: { height: 6, borderRadius: radius.pill },
});
