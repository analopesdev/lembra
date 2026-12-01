import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, StyleSheet } from "react-native";

import { AuthFailure, session } from "@/data/auth";
import { Button, Input, Text } from "@/shared/ui";

import { AuthScaffold } from "./parts";

export const RESEND_SECONDS = 60;

type Props = { email: string; name: string; onDone: () => void; onBack: () => void };

export function CodeScreen({ email, name, onDone, onBack }: Props) {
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
    if (code.length !== 6) {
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
      heading={tr("auth.code.heading")}
      lead={tr("auth.code.lead", { email })}
      onBack={onBack}
    >
      <Input
        label={tr("auth.code.label")}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={6}
        error={error}
      />
      {wait > 0 ? (
        <Text variant="label" tone="textMuted" style={styles.center}>
          {tr("auth.code.resendIn", { time: `0:${String(wait).padStart(2, "0")}` })}
        </Text>
      ) : (
        <Button label={tr("auth.code.resend")} variant="ghost" onPress={() => void resend()} />
      )}
      <Button label={tr("auth.code.change")} variant="ghost" onPress={onBack} />
      <Button
        label={tr("auth.code.openMail")}
        variant="secondary"
        onPress={() => void Linking.openURL("mailto:").catch(() => undefined)}
      />
      <Text variant="legenda" tone="textMuted" style={styles.center}>
        {tr("auth.code.spam")}
      </Text>
      <Button label={tr("auth.code.confirm")} onPress={() => void confirm()} loading={busy} />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({ center: { textAlign: "center" } });
