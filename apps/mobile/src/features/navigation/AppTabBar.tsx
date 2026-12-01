import { Folder, House, User } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { AddSheet, type AddChoice } from "@/features/add-menu";
import { BottomNav, type NavItem } from "@/shared/ui";

const ROUTE_TO_KEY: Record<string, string> = {
  index: "hoje",
  colecoes: "colecoes",
  perfil: "perfil",
};
const KEY_TO_ROUTE: Record<string, string> = {
  hoje: "index",
  colecoes: "colecoes",
  perfil: "perfil",
};

type Props = {
  activeRoute: string;
  onNavigate: (route: string) => void;
  onChoose?: (choice: AddChoice) => void;
};

export function AppTabBar({ activeRoute, onNavigate, onChoose }: Props) {
  const { t } = useTranslation();
  const [adding, setAdding] = useState(false);
  const items: NavItem[] = [
    { key: "hoje", label: t("tabs.today"), icon: House },
    { key: "colecoes", label: t("tabs.collections"), icon: Folder },
    { key: "perfil", label: t("tabs.profile"), icon: User },
  ];
  return (
    <>
      <BottomNav
        items={items}
        active={ROUTE_TO_KEY[activeRoute] ?? "hoje"}
        onSelect={(key) => onNavigate(KEY_TO_ROUTE[key] ?? "index")}
        onAdd={() => setAdding(true)}
        addLabel={t("tabs.add")}
      />
      <AddSheet
        visible={adding}
        onClose={() => setAdding(false)}
        onChoose={(choice) => {
          setAdding(false);
          onChoose?.(choice);
        }}
      />
    </>
  );
}
