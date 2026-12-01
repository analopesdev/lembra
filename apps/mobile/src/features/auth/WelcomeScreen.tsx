import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { Button, LogoMark, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

type Props = { onEmail: () => void; onClose: () => void };

export function WelcomeScreen({ onEmail, onClose }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const soon = tr("add.soon");
  return (
    <View style={[styles.screen, { backgroundColor: t.background }]}>
      <View style={styles.brand}>
        <LogoMark />
        <Text variant="titulo">lembra</Text>
        <Text variant="pergunta" accessibilityRole="header" style={styles.center}>
          {tr("auth.welcome.title")}
        </Text>
        <Text variant="corpo" tone="textMuted" style={styles.center}>
          {tr("auth.welcome.lead")}
        </Text>
      </View>
      <View style={styles.actions}>
        <Button label={tr("auth.welcome.email")} onPress={onEmail} />
        {["Apple", "Google"].map((provider) => (
          <Button
            key={provider}
            label={tr("auth.welcome.with", { provider })}
            variant="secondary"
            disabled
            accessibilityLabel={`${tr("auth.welcome.with", { provider })}, ${soon}`}
          />
        ))}
        <Button label={tr("auth.welcome.later")} variant="ghost" onPress={onClose} />
        <Text variant="legenda" tone="textMuted" style={styles.center}>
          {tr("auth.welcome.terms")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingTop: 56, paddingHorizontal: space.xl, paddingBottom: 32 },
  brand: { flex: 1, alignItems: "center", justifyContent: "center", gap: space.md },
  center: { textAlign: "center" },
  actions: { gap: space.sm },
});
