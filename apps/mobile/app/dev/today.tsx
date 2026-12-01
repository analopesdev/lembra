import { View } from "react-native";

import { SAMPLE_TODAY, TodayView } from "@/features/today";
import { BottomNav } from "@/shared/ui";
import { useTheme } from "@/shared/ui/useTheme";

export default function TodayPreview() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: t.background, width: 390, height: 844, overflow: "hidden" }}>
      <TodayView model={SAMPLE_TODAY} />
      <BottomNav
        active="hoje"
        onSelect={() => undefined}
        onAdd={() => undefined}
        addLabel="Adicionar material"
        items={[
          { key: "hoje", label: "Hoje", icon: "home" },
          { key: "colecoes", label: "Coleções", icon: "folder" },
          { key: "quizzes", label: "Quizzes", icon: "quiz" },
          { key: "progresso", label: "Progresso", icon: "target" },
        ]}
      />
    </View>
  );
}
