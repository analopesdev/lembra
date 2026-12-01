import { LinearGradient } from "expo-linear-gradient";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { Button, Icon, Memo, Reveal, Text } from "@/shared/ui";
import { fonts } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

type Props = { onStart: () => void; onSignIn: () => void; onClose: () => void };

export function WelcomeScreen({ onStart, onSignIn, onClose }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <ScrollView style={{ backgroundColor: t.introDeco }} contentContainerStyle={styles.screen}>
      <LinearGradient
        colors={[t.hero, t.introDeco]}
        start={{ x: 0.4, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={styles.hero}
      >
        <View style={[styles.blue, { backgroundColor: t.welcomeBlue }]} />
        <View style={[styles.coral, { backgroundColor: t.welcomeCoral }]} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr("common.close")}
          onPress={onClose}
          hitSlop={8}
          style={styles.close}
        >
          <Icon icon={X} size={20} color="onHeroMuted" />
        </Pressable>
        <View style={styles.mascot}>
          <Memo size={150} mood="cheer" />
        </View>
        <Reveal index={0} style={styles.brand}>
          <Svg width={44} height={33} viewBox="0 0 120 90" fill="none">
            <Path
              d="M8 18 C14 52 20 66 28 72 L28 18 C38 42 48 52 60 56 L60 18 C74 30 88 34 102 36 L102 18 L110 18"
              stroke={t.onHero}
              strokeWidth={11}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Circle cx={112} cy={18} r={9} fill={t.spark} />
          </Svg>
          <Text tone="onHero" style={styles.name}>
            lembra
          </Text>
        </Reveal>
        <Reveal index={1}>
          <Text accessibilityRole="header" tone="onHero" style={styles.headline}>
            {tr("auth.welcome.line1")}
            {"\n"}
            {tr("auth.welcome.line2Start")}
            <Text style={[styles.headline, { color: t.spark }]}>{tr("auth.welcome.highlight")}</Text>
            {tr("auth.welcome.line2End")}
          </Text>
        </Reveal>
        <Reveal index={2}>
          <Text tone="onHeroMuted" style={styles.lead}>
            {tr("auth.welcome.lead")}
          </Text>
        </Reveal>
      </LinearGradient>
      <View style={[styles.actions, { backgroundColor: t.surface }]}>
        <Button label={tr("auth.welcome.start")} onPress={onStart} />
        <Button label={tr("auth.welcome.existing")} variant="secondary" onPress={onSignIn} />
        <Text variant="legenda" tone="textMuted" style={styles.terms}>
          {tr("auth.welcome.terms")}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1 },
  hero: {
    flex: 1,
    justifyContent: "flex-end",
    gap: 18,
    paddingTop: 60,
    paddingHorizontal: 28,
    paddingBottom: 20,
    overflow: "hidden",
  },
  blue: { position: "absolute", width: 220, height: 220, borderRadius: 110, top: 60, right: -50 },
  coral: { position: "absolute", width: 150, height: 150, borderRadius: 75, top: 200, left: -40 },
  close: {
    position: "absolute",
    top: 44,
    right: 16,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  mascot: { alignItems: "center", marginTop: 40, marginBottom: "auto" },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  name: { fontFamily: fonts.display.semibold, fontSize: 26, lineHeight: 32 },
  headline: { fontFamily: fonts.display.semibold, fontSize: 34, lineHeight: 37 },
  lead: { fontSize: 15, lineHeight: 22 },
  actions: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 26,
    paddingHorizontal: 24,
    paddingBottom: 34,
    gap: 12,
  },
  terms: { textAlign: "center", marginTop: 4 },
});
