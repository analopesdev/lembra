import * as SecureStore from "expo-secure-store";

const KEY = "lembra.session";

export const WEB_CLIENT = false;

export async function readStored(): Promise<string | null> {
  return SecureStore.getItemAsync(KEY);
}

export async function writeStored(value: string | null): Promise<void> {
  if (value === null) await SecureStore.deleteItemAsync(KEY);
  else await SecureStore.setItemAsync(KEY, value);
}
