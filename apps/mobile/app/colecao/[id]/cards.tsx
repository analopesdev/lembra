import { useLocalSearchParams, useRouter } from "expo-router";

import { CardsScreen } from "@/features/collections";

export default function CardsRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <CardsScreen
      collectionId={id}
      onBack={() => router.back()}
      onNewCard={() => router.push({ pathname: "/card/novo", params: { collectionId: id } })}
      onOpenCard={(cardId) => router.push(`/card/${cardId}`)}
    />
  );
}
