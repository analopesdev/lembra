import { useRouter } from "expo-router";

import { EmailScreen } from "@/features/auth";

export default function Route() {
  const router = useRouter();
  return (
    <EmailScreen
      mode="signup"
      onSent={(email, name) => router.push({ pathname: "/entrar/codigo", params: { email, name } })}
      onSwitch={() => router.replace("/entrar/email")}
      onBack={() => router.back()}
    />
  );
}
