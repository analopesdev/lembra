import { useEffect, useSyncExternalStore } from "react";

import { session, type Account } from "@/data/auth";

export function useAccount(): Account | null {
  useEffect(() => {
    void session.load();
  }, []);
  return useSyncExternalStore(session.subscribe, session.current, () => null);
}
