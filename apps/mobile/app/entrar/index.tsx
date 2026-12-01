import { useRouter } from "expo-router";

import { WelcomeScreen } from "@/features/auth";

export default function WelcomeRoute() {
  const router = useRouter();
  return (
    <WelcomeScreen
      onStart={() => router.push("/entrar/criar-conta")}
      onSignIn={() => router.push("/entrar/email")}
      onClose={() => (router.canGoBack() ? router.back() : router.replace("/"))}
    />
  );
}
