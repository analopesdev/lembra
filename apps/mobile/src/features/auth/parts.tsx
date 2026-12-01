import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { KeyboardScroll, Memo, ScreenHeader, Stagger, Text } from "@/shared/ui";
import { fonts, space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

export function AuthScaffold({
  title,
  memoSize = 72,
  caption,
  onBack,
  children,
}: {
  title: string;
  memoSize?: number;
  caption: React.ReactNode;
  onBack: () => void;
  children: React.ReactNode;
}) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  return (
    <KeyboardScroll style={{ backgroundColor: t.background }} contentContainerStyle={styles.content}>
      <Stagger>
        <ScreenHeader title={title} backLabel={tr("collection.back")} onBack={onBack} />
        <View style={styles.intro}>
          <Memo size={memoSize} />
          {caption}
        </View>
        {children}
      </Stagger>
    </KeyboardScroll>
  );
}

export function Caption({ children }: { children: string }) {
  return (
    <Text tone="textMuted" style={styles.caption}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: 60, paddingHorizontal: space.xl, paddingBottom: 20, gap: space.lg },
  intro: { alignItems: "center", gap: 6, marginVertical: space.xs },
  caption: { fontFamily: fonts.display.semibold, fontSize: 16, lineHeight: 22, textAlign: "center" },
});
