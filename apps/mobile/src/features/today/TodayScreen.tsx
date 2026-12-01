import { TodayView } from "./TodayView";
import { useTodayModel } from "./useTodayModel";

type Props = {
  onStartSession?: () => void;
  onOpenProfile?: () => void;
  onSeeCollections?: () => void;
  onOpenCollection?: (id: string) => void;
};

export function TodayScreen(props: Props) {
  return <TodayView model={useTodayModel()} {...props} />;
}
