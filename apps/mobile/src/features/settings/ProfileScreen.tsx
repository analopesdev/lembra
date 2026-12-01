import Constants from "expo-constants";
import { useCallback, useEffect, useState } from "react";

import { session } from "@/data/auth";
import { getContainer } from "@/data/container";
import { useAccount } from "@/features/auth";
import {
  defaultSettings,
  normalizeNewCards,
  normalizeWeekdays,
  type DailyMinutes,
  type Settings,
  type ThemePreference,
} from "@/domain/settings/settings";
import { useTodayModel } from "@/features/today";

import { ProfileView } from "./ProfileView";
import { useBackupActions } from "./useBackupActions";

type Props = { onBack?: () => void; onSignIn?: () => void };

export function ProfileScreen({ onBack, onSignIn }: Props) {
  const account = useAccount();
  const [settings, setSettings] = useState<Settings | null>(null);
  const today = useTodayModel();
  const memory = today.memoryRetained;
  const backup = useBackupActions();

  useEffect(() => {
    let cancelled = false;
    void getContainer().then(async (c) => {
      const saved = (await c.settings.get()) ?? defaultSettings(c.now());
      if (!cancelled) setSettings(saved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const update = useCallback(async (patch: Partial<Settings>) => {
    const c = await getContainer();
    const base = (await c.settings.get()) ?? defaultSettings(c.now());
    const next: Settings = { ...base, ...patch, updatedAt: c.now() };
    setSettings(next);
    await c.settings.save(next);
  }, []);

  if (!settings) return null;
  return (
    <ProfileView
      minutes={settings.dailyMinutes}
      onMinutes={(v: DailyMinutes) => void update({ dailyMinutes: v })}
      newCards={settings.newCardsPerDay}
      onNewCards={(v) => void update({ newCardsPerDay: normalizeNewCards(v) })}
      offWeekdays={settings.offWeekdays}
      onToggleWeekday={(d) =>
        void update({
          offWeekdays: normalizeWeekdays(
            settings.offWeekdays.includes(d)
              ? settings.offWeekdays.filter((x) => x !== d)
              : [...settings.offWeekdays, d],
          ),
        })
      }
      theme={settings.theme}
      onTheme={(v: ThemePreference) => void update({ theme: v })}
      glassNav={settings.glassNav}
      onGlassNav={(v) => void update({ glassNav: v })}
      avatarSeed={settings.avatarSeed}
      onAvatarSeed={(v) => void update({ avatarSeed: v })}
      backup={{
        busy: backup.busy,
        message: backup.message,
        onExportJson: () => void backup.exportJson(),
        onExportCsv: () => void backup.exportCsv(),
        onImport: () => void backup.importJson(),
      }}
      retainedCount={memory}
      streakDays={today.streakDays}
      freezesLeft={today.freezesLeft}
      version={Constants.expoConfig?.version ?? "1.0.0"}
      account={account}
      onSignIn={() => onSignIn?.()}
      onSignOut={() => void session.signOut()}
      onBack={onBack}
    />
  );
}
