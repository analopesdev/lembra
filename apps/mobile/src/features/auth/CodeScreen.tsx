import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { AuthFailure, session } from "@/data/auth";
import { Button, Num, Text } from "@/shared/ui";
import { useTheme } from "@/shared/ui/useTheme";

import { AuthScaffold } from "./parts";

export const RESEND_SECONDS = 60;
const DIGITS = 6;

type Props = { email: string; name: string; onDone: () => void; onBack: () => void };

export function CodeScreen({ email, name, onDone, onBack }: Props) {
  const t = useTheme();
  const { t: tr } = useTranslation();
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const fail = (e: unknown) =>
    setError(tr(`auth.errors.${e instanceof AuthFailure ? e.reason : "unavailable"}`));

  const confirm = async () => {
    if (code.length !== DIGITS) {
      setError(tr("auth.errors.wrong_code"));
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await session.verify({ email, code, name, device: tr("auth.device") });
      onDone();
    } catch (e) {
      fail(e);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setError(undefined);
    setWait(RESEND_SECONDS);
    await session.requestCode(email).catch(fail);
  };

  return (
    <AuthScaffold
      title={tr("auth.code.title")}
      memoSize={80}
      onBack={onBack}
      caption={
        <Text variant="label" tone="textMuted" style={styles.sent}>
          {tr("auth.code.lead")}
          {"\n"}
          <Text variant="label" style={styles.email}>
            {email}
          </Text>
        </Text>
      }
    >
      <View>
        <View style={styles.otp} importantForAccessibility="no-hide-descendants">
          {Array.from({ length: DIGITS }, (_, i) => {
            const filled = i < code.length;
            const current = i === code.length;
            return (
              <View
                key={i}
                style={[
                  styles.box,
                  { backgroundColor: t.surface, borderColor: filled || current ? t.button : t.border },
                  (filled || current) && { boxShadow: t.focusRing },
                ]}
              >
                <Num size={23}>{code[i] ?? ""}</Num>
              </View>
            );
          })}
        </View>
        <TextInput
          accessibilityLabel={tr("auth.code.label")}
          value={code}
          onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, DIGITS))}
          keyboardType="number-pad"
          autoComplete="one-time-code"
          autoFocus
          caretHidden
          style={styles.hidden}
        />
      </View>
      {error ? (
        <Text variant="label" tone="danger" accessibilityRole="alert" style={styles.sent}>
          {error}
        </Text>
      ) : null}
      <Button label={tr("auth.code.confirm")} onPress={() => void confirm()} loading={busy} />
      <View style={styles.resend}>
        <Text variant="label" tone="textMuted">
          {tr("auth.code.missing")}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: wait > 0 }}
          disabled={wait > 0}
          onPress={() => void resend()}
          hitSlop={12}
        >
          <Text variant="label" tone="link" style={styles.email}>
            {wait > 0
              ? tr("auth.code.resendIn", { time: `0:${String(wait).padStart(2, "0")}` })
              : tr("auth.code.resend")}
          </Text>
        </Pressable>
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  sent: { textAlign: "center" },
  email: { fontWeight: "700" },
  otp: { flexDirection: "row", justifyContent: "center", gap: 9 },
  box: {
    width: 44,
    height: 54,
    borderRadius: 14,
    borderWidth: 1.6,
    alignItems: "center",
    justifyContent: "center",
  },
  hidden: { ...StyleSheet.absoluteFill, opacity: 0.01 },
  resend: { flexDirection: "row", justifyContent: "center", gap: 4 },
});
