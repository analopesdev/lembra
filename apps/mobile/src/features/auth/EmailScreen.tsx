import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";

import { AuthFailure, session } from "@/data/auth";
import { Button, Input, Text } from "@/shared/ui";
import { useTheme } from "@/shared/ui/useTheme";

import { AuthScaffold, Caption } from "./parts";

type Props = {
  mode: "signin" | "signup";
  onSent: (email: string, name: string) => void;
  onBack: () => void;
};

export function EmailScreen({ mode, onSent, onBack }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const signup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError(tr("auth.errors.invalid_email"));
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await session.requestCode(address);
      onSent(address, name.trim());
    } catch (e) {
      if (e instanceof AuthFailure && e.reason === "too_soon") onSent(address, name.trim());
      else setError(tr(`auth.errors.${e instanceof AuthFailure ? e.reason : "unavailable"}`));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthScaffold
      title={tr(`auth.${mode}.title`)}
      caption={<Caption>{tr(`auth.${mode}.caption`)}</Caption>}
      onBack={onBack}
    >
      {signup ? <Input label={tr("auth.name")} value={name} onChangeText={setName} maxLength={60} /> : null}
      <Input
        label={tr("auth.email")}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        onSubmitEditing={() => void send()}
        error={error}
      />
      <Button label={tr(`auth.${mode}.submit`)} onPress={() => void send()} loading={busy} />
      {signup ? (
        <View style={styles.or}>
          <View style={[styles.rule, { backgroundColor: t.border }]} />
          <Text variant="legenda" tone="textMuted" style={styles.orText}>
            {tr("auth.or")}
          </Text>
          <View style={[styles.rule, { backgroundColor: t.border }]} />
        </View>
      ) : null}
      {signup ? (
        <View style={styles.social}>
          {["Apple", "Google"].map((provider) => (
            <Button
              key={provider}
              label={tr("auth.with", { provider })}
              variant="secondary"
              disabled
              accessibilityLabel={`${tr("auth.with", { provider })}, ${tr("add.soon")}`}
            />
          ))}
        </View>
      ) : null}
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  or: { flexDirection: "row", alignItems: "center", gap: 10 },
  rule: { flex: 1, height: 1 },
  orText: { fontWeight: "700" },
  social: { gap: 10 },
});
