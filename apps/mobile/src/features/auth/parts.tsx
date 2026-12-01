import { ChevronLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import { Button, Icon, KeyboardScroll, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

export function AuthScaffold({
  title,
  heading,
  lead,
  onBack,
  children,
}: {
  title: string;
  heading: string;
  lead: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <KeyboardScroll style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={tr("collection.back")}
          onPress={onBack}
          style={[styles.back, { borderColor: t.border, backgroundColor: t.surface }]}
        >
          <Icon icon={ChevronLeft} size={20} strokeWidth={2.2} />
        </Pressable>
        <Text variant="titulo" style={styles.title}>
          {title}
        </Text>
        <View style={styles.spacer} />
      </View>
      <View style={styles.intro}>
        <Text variant="pergunta" accessibilityRole="header">
          {heading}
        </Text>
        <Text variant="corpo" tone="textMuted">
          {lead}
        </Text>
      </View>
      {children}
    </KeyboardScroll>
  );
}

export function SocialButtons() {
  const { t: tr } = useTranslation();
  return (
    <View style={styles.social}>
      {(["Apple", "Google"] as const).map((provider) => (
        <View key={provider} style={styles.flex}>
          <Button
            label={provider}
            variant="secondary"
            disabled
            accessibilityLabel={`${provider}, ${tr("add.soon")}`}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 56, paddingHorizontal: space.xl, paddingBottom: 32, gap: space.xl },
  header: { flexDirection: "row", alignItems: "center", gap: space.md },
  back: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, textAlign: "center", fontSize: 20 },
  spacer: { width: 40 },
  intro: { gap: space.sm },
  social: { flexDirection: "row", gap: space.sm },
  flex: { flex: 1 },
});
