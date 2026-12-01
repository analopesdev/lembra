import { useLocalSearchParams, useRouter } from "expo-router";

import { CodeScreen } from "@/features/auth";

export default function CodeRoute() {
  const router = useRouter();
  const { email, name } = useLocalSearchParams<{ email: string; name?: string }>();
  return (
    <CodeScreen
      email={email}
      name={name ?? ""}
      onDone={() => router.dismissTo("/perfil")}
      onBack={() => router.back()}
    />
  );
}
