const KEY = "lembra.session";

export const WEB_CLIENT = true;

export async function readStored(): Promise<string | null> {
  return typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
}

export async function writeStored(value: string | null): Promise<void> {
  if (typeof localStorage === "undefined") return;
  if (value === null) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, value);
}
