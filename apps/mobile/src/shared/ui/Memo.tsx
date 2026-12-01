import { useEffect, useState } from "react";
import { Animated, Easing } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";

import { popEase, useReduceMotion } from "./motion";
import { useTheme } from "./useTheme";

export type MemoMood = "bob" | "cheer" | "still";

const BLINK_EVERY = 4000;
const BLINK_MS = 140;

function useBlink(enabled: boolean): boolean {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let open: ReturnType<typeof setTimeout> | undefined;
    const timer = setInterval(() => {
      setClosed(true);
      open = setTimeout(() => setClosed(false), BLINK_MS);
    }, BLINK_EVERY);
    return () => {
      clearInterval(timer);
      if (open) clearTimeout(open);
    };
  }, [enabled]);
  return closed;
}

export function Memo({ size = 64, mood = "bob" }: { size?: number; mood?: MemoMood }) {
  const t = useTheme();
  const reduce = useReduceMotion();
  const closed = useBlink(!reduce && mood !== "still");
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduce || mood === "still") {
      progress.setValue(mood === "cheer" ? 1 : 0);
      return;
    }
    progress.setValue(0);
    const run =
      mood === "bob"
        ? Animated.loop(
            Animated.timing(progress, {
              toValue: 1,
              duration: 2600,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),
          )
        : Animated.timing(progress, { toValue: 1, duration: 700, easing: popEase, useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [mood, reduce, progress]);

  const transform =
    mood === "cheer"
      ? [
          { scale: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.7, 1.12, 1] }) },
          {
            rotate: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: ["-8deg", "6deg", "0deg"] }),
          },
        ]
      : [
          { translateY: progress.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -7, 0] }) },
          {
            rotate: progress.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: ["-1.5deg", "1.5deg", "-1.5deg"],
            }),
          },
        ];

  const eye = (cx: number, pupil: number) => (
    <G>
      <Ellipse cx={cx} cy={58} rx={6.5} ry={closed ? 0.8 : 6.5} fill={t.onHero} />
      {closed ? null : (
        <>
          <Circle cx={pupil} cy={59} r={3.4} fill={t.introDeco} />
          <Circle cx={pupil + 1.5} cy={57.5} r={1.1} fill={t.onHero} />
        </>
      )}
    </G>
  );

  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Memo"
      style={{ width: size, height: size, transform }}
    >
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Ellipse cx={60} cy={112} rx={30} ry={6} fill={t.memoShadow} />
        <Ellipse cx={34} cy={56} rx={20} ry={24} fill={t.button} />
        <Ellipse cx={37} cy={56} rx={12} ry={15} fill={t.buttonStart} />
        <Ellipse cx={86} cy={56} rx={20} ry={24} fill={t.button} />
        <Ellipse cx={83} cy={56} rx={12} ry={15} fill={t.buttonStart} />
        <Rect x={30} y={34} width={60} height={58} rx={28} fill={t.buttonStart} />
        <Rect x={30} y={34} width={60} height={30} rx={22} fill={t.button} opacity={0.25} />
        <Path d="M60 78 q-3 16 -12 20 q-7 3 -9 -3 q-2 -5 4 -7 q7 -2 9 -12z" fill={t.buttonStart} />
        <Circle cx={47} cy={78} r={2.4} fill={t.onHero} opacity={0.55} />
        {eye(48, 49)}
        {eye(73, 72)}
        <Path d="M40 46 q7 -6 14 -2" stroke={t.button} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Path d="M66 44 q7 -4 14 2" stroke={t.button} strokeWidth={3} fill="none" strokeLinecap="round" />
        <Circle cx={60} cy={40} r={3.5} fill={t.spark} />
      </Svg>
    </Animated.View>
  );
}
