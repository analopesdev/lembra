import { Children, isValidElement, useEffect, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useTheme } from "./useTheme";

export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const popEase = Easing.bezier(0.34, 1.56, 0.64, 1);

export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled?.()
      ?.then((v) => {
        if (!cancelled) setReduce(v);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener?.("reduceMotionChanged", setReduce);
    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, []);
  return reduce;
}

function useEntrance(duration: number, delay: number, easing: (v: number) => number): Animated.Value {
  const reduce = useReduceMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduce) {
      progress.setValue(1);
      return;
    }
    const run = Animated.timing(progress, { toValue: 1, duration, delay, easing, useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [reduce, progress, duration, delay, easing]);
  return progress;
}

type MotionProps = { children: React.ReactNode; style?: StyleProp<ViewStyle> };

export function Reveal({ index = 0, children, style }: MotionProps & { index?: number }) {
  const progress = useEntrance(500, index * 70 + 60, easeOut);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export function Stagger({ children }: { children: React.ReactNode }) {
  return Children.toArray(children).map((child, i) => (
    <Reveal key={isValidElement(child) && child.key !== null ? child.key : i} index={Math.min(i, 8)}>
      {child}
    </Reveal>
  ));
}

export function Pop({ children, style }: MotionProps) {
  const progress = useEntrance(500, 0, popEase);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }),
          transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

const PIECES = 60;

const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function Piece({ index, color }: { index: number; color: string }) {
  const { width, height } = useWindowDimensions();
  const [fall] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = Animated.timing(fall, {
      toValue: 1,
      duration: 1600 + noise(index, 1) * 1400,
      delay: noise(index, 2) * 500,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start();
    return () => run.stop();
  }, [fall, index]);
  const spin = noise(index, 3) * 360;
  return (
    <Animated.View
      style={[
        styles.piece,
        {
          backgroundColor: color,
          left: noise(index, 4) * width,
          transform: [
            { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
            {
              rotate: fall.interpolate({
                inputRange: [0, 1],
                outputRange: [`${spin}deg`, `${spin + 720}deg`],
              }),
            },
          ],
        },
      ]}
    />
  );
}

export function Confetti() {
  const t = useTheme();
  const reduce = useReduceMotion();
  if (reduce) return null;
  const colors = [t.spark, t.buttonStart, t.success, t.onCollection3, t.confettiGold];
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.sky}
    >
      {Array.from({ length: PIECES }, (_, i) => (
        <Piece key={i} index={i} color={colors[i % colors.length] ?? t.spark} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  piece: { position: "absolute", top: -20, width: 10, height: 14, borderRadius: 2 },
});
