import { useEffect, useState } from "react";
import { Animated, Modal, Pressable, StyleSheet, View, useWindowDimensions } from "react-native";

import { easeOut } from "./motion";

import { radius, space } from "./theme";
import { useTheme } from "./useTheme";

type Props = { visible: boolean; onClose: () => void; closeLabel: string; children: React.ReactNode };

/** Folha inferior: fundo escurecido por `scrim`, painel com cantos 28 e alça. */
export function Sheet({ visible, onClose, closeLabel, children }: Props) {
  const t = useTheme();
  const { height } = useWindowDimensions();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!visible) return;
    progress.setValue(0);
    const run = Animated.timing(progress, {
      toValue: 1,
      duration: 440,
      easing: easeOut,
      useNativeDriver: true,
    });
    run.start();
    return () => run.stop();
  }, [visible, progress]);
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        onPress={onClose}
        style={[styles.scrim, { backgroundColor: t.scrim }]}
      />
      <Animated.View
        style={[
          styles.panel,
          {
            backgroundColor: t.background,
            transform: [
              { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }) },
            ],
          },
        ]}
      >
        <View style={[styles.handle, { backgroundColor: t.border }]} />
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill },
  panel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
    paddingBottom: 36,
    gap: space.md,
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: radius.pill },
});
