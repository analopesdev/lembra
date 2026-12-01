import { apiBaseUrl } from "../media/upload";
import { createAuthApi } from "./api";
import { createSession } from "./session";
import { readStored, WEB_CLIENT, writeStored } from "./storage";

export { AuthFailure, type AuthError } from "./api";
export type { Account, Session } from "./session";

export const session = createSession(
  createAuthApi(() => apiBaseUrl(), WEB_CLIENT),
  { read: readStored, write: writeStored },
);
