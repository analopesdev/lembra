import { useRouter } from "expo-router";

import { EmailScreen } from "@/features/auth";

export default function Route() {
  const router = useRouter();
  return (
    <EmailScreen
      mode="signin"
      onSent={(email, name) => router.push({ pathname: "/entrar/codigo", params: { email, name } })}
      onSwitch={() => router.replace("/entrar/criar-conta")}
      onBack={() => router.back()}
    />
  );
}
