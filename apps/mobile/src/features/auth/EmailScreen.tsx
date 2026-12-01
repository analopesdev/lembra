import { Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";

import { AuthFailure, session } from "@/data/auth";
import { Button, Icon, Input, Text } from "@/shared/ui";
import { space } from "@/shared/ui/theme";
import { useTheme } from "@/shared/ui/useTheme";

import { AuthScaffold, SocialButtons } from "./parts";

type Props = {
  mode: "signin" | "signup";
  onSent: (email: string, name: string) => void;
  onSwitch: () => void;
  onBack: () => void;
};

export function EmailScreen({ mode, onSent, onSwitch, onBack }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const signup = mode === "signup";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const address = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError(tr("auth.errors.invalid_email"));
      return;
    }
    if (signup && !accepted) {
      setError(tr("auth.errors.terms"));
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
      heading={tr(`auth.${mode}.heading`)}
      lead={tr(`auth.${mode}.lead`)}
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
      {signup ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={tr("auth.accept")}
          accessibilityState={{ checked: accepted }}
          onPress={() => setAccepted((v) => !v)}
          style={styles.accept}
        >
          <View
            style={[
              styles.box,
              {
                borderColor: accepted ? t.button : t.border,
                backgroundColor: accepted ? t.button : t.surface,
              },
            ]}
          >
            {accepted ? <Icon icon={Check} size={16} color="onButton" strokeWidth={3} /> : null}
          </View>
          <Text variant="label" style={styles.flex}>
            {tr("auth.accept")}
          </Text>
        </Pressable>
      ) : null}
      <Button
        label={tr(signup ? "auth.signup.submit" : "auth.signin.submit")}
        onPress={() => void send()}
        loading={busy}
      />
      <Text variant="legenda" tone="textMuted" style={styles.center}>
        {tr("auth.or")}
      </Text>
      <SocialButtons />
      <Button label={tr(`auth.${mode}.switch`)} variant="ghost" onPress={onSwitch} />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  accept: { flexDirection: "row", alignItems: "center", gap: space.md, minHeight: 44 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1 },
  center: { textAlign: "center" },
});
