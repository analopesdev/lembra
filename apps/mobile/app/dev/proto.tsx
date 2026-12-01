import { useLocalSearchParams } from "expo-router";
import { View } from "react-native";

import { CodeScreen, EmailScreen, WelcomeScreen } from "@/features/auth";

import { CollectionDetailView, CollectionsListView, NewCollectionView } from "@/features/collections";
import { SAMPLE_TODAY, TodayView } from "@/features/today";
import { BottomNav } from "@/shared/ui";
import { useTheme } from "@/shared/ui/useTheme";

const noop = () => undefined;
const card = (
  id: string,
  name: string,
  due: number,
  cards: number,
  icon: string,
  tone: string,
  progress: number,
  exam: number | null,
) => ({
  id,
  name,
  dueToday: due,
  cardCount: cards,
  icon,
  tone,
  progress,
  examDaysLeft: exam,
});
const collections = [
  card("a", "Anatomia I", 18, 64, "bone", "tint", 0.78, 6),
  card("b", "Fisiologia", 15, 88, "heart", "collection2", 0.4, null),
  card("c", "Bioquímica", 9, 52, "flask", "collection3", 0.6, null),
];
const row = (id: string, front: string, kind: "due" | "mastered" | "learning", due: string) => ({
  id,
  front,
  kind,
  due,
  dueNow: kind === "due",
  suspended: false,
});

export default function ProtoPreview() {
  const t = useTheme();
  const { s } = useLocalSearchParams<{ s?: string }>();
  const nav = (active: string) => (
    <BottomNav
      active={active}
      onSelect={noop}
      onAdd={noop}
      addLabel="Adicionar material"
      items={[
        { key: "hoje", label: "Hoje", icon: "home" },
        { key: "colecoes", label: "Coleções", icon: "folder" },
        { key: "perfil", label: "Perfil", icon: "user" },
      ]}
    />
  );
  return (
    <View style={{ width: 390, height: 844, overflow: "hidden", backgroundColor: t.background }}>
      {s === "entrar" ? (
        <WelcomeScreen onStart={noop} onSignIn={noop} onClose={noop} />
      ) : s === "entrarEmail" ? (
        <EmailScreen mode="signin" onSent={noop} onBack={noop} />
      ) : s === "criarConta" ? (
        <EmailScreen mode="signup" onSent={noop} onBack={noop} />
      ) : s === "codigo" ? (
        <CodeScreen email="ana.lopes@email.com" name="Ana" onDone={noop} onBack={noop} />
      ) : s === "colecoes" ? (
        <>
          <CollectionsListView collections={collections} onOpen={noop} onCreate={noop} />
          {nav("colecoes")}
        </>
      ) : s === "colecao" ? (
        <CollectionDetailView
          name="Anatomia I"
          readinessPct={78}
          targetPct={95}
          examDaysLeft={6}
          dueCount={18}
          cardCount={64}
          rows={[
            row("1", "Qual é o principal flexor do cotovelo?", "due", "hoje"),
            row("2", "Em qual plano ocorre a flexão?", "due", "hoje"),
            row("3", "Qual nervo inerva o bíceps braquial?", "mastered", "23d"),
            row("4", "Ossos da articulação do joelho?", "learning", "2d"),
          ]}
          onStudy={noop}
          onSeeAll={noop}
          onOpenCard={noop}
          onNewCard={noop}
          onEdit={noop}
          onBack={noop}
        />
      ) : s === "novaColecao" ? (
        <NewCollectionView
          name="Anatomia I"
          onName={noop}
          icon="bone"
          tone="tint"
          onIcon={noop}
          exam="04/12/2026"
          onExam={noop}
          examDaysLeft={12}
          onSubmit={noop}
          onBack={noop}
        />
      ) : (
        <>
          <TodayView
            model={{
              ...SAMPLE_TODAY,
              collections: collections.slice(0, 2),
              dayPlanned: 47,
              dayDone: 29,
              streakDays: 14,
              dueCount: 42,
              sessionMinutes: 10,
            }}
          />
          {nav("hoje")}
        </>
      )}
    </View>
  );
}
