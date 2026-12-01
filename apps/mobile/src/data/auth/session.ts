import type { AuthApi, SignedIn } from "./api";

export interface SessionStorage {
  read(): Promise<string | null>;
  write(value: string | null): Promise<void>;
}

export interface Account {
  readonly userId: string;
  readonly email: string;
  readonly name: string;
}

function parse(raw: string | null): SignedIn | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<SignedIn>;
    if (typeof v.userId !== "string" || typeof v.email !== "string") return null;
    return { userId: v.userId, email: v.email, name: v.name ?? "", refreshToken: v.refreshToken ?? null };
  } catch {
    return null;
  }
}

export function createSession(api: AuthApi, storage: SessionStorage) {
  let account: Account | null = null;
  let refreshToken: string | null = null;
  let loading: Promise<void> | null = null;
  const listeners = new Set<() => void>();

  const apply = (value: SignedIn | null) => {
    account = value ? { userId: value.userId, email: value.email, name: value.name } : null;
    refreshToken = value?.refreshToken ?? null;
    for (const l of [...listeners]) l();
  };

  return {
    current: () => account,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    load(): Promise<void> {
      loading ??= storage
        .read()
        .then((raw) => apply(parse(raw)))
        .catch(() => undefined);
      return loading;
    },
    requestCode: (email: string) => api.requestCode(email),
    async verify(input: { email: string; code: string; name: string; device: string }): Promise<void> {
      const signed = await api.verify(input);
      await storage.write(JSON.stringify(signed));
      apply(signed);
    },
    async signOut(): Promise<void> {
      const token = refreshToken;
      await storage.write(null);
      apply(null);
      await api.signOut(token).catch(() => undefined);
    },
  };
}

export type Session = ReturnType<typeof createSession>;
