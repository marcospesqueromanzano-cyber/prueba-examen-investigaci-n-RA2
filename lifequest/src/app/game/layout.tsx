import { GameWrapper } from "@/components/layout/GameWrapper";

export default function GameLayout({ children }: { children: React.ReactNode }) {
  return <GameWrapper>{children}</GameWrapper>;
}
