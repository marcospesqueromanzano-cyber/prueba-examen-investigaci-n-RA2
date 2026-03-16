export const RANK_TITLES: { minLevel: number; title: string; color: string }[] = [
  { minLevel: 1,   title: "Novato",         color: "#9CA3AF" },
  { minLevel: 5,   title: "Aprendiz",       color: "#10B981" },
  { minLevel: 10,  title: "Aventurero",     color: "#3B82F6" },
  { minLevel: 20,  title: "Guerrero",       color: "#8B5CF6" },
  { minLevel: 30,  title: "Veterano",       color: "#F59E0B" },
  { minLevel: 50,  title: "Maestro",        color: "#EF4444" },
  { minLevel: 75,  title: "Campeón",        color: "#EC4899" },
  { minLevel: 100, title: "Leyenda",        color: "#F97316" },
  { minLevel: 150, title: "Héroe Mítico",   color: "#06B6D4" },
  { minLevel: 200, title: "Dios Ascendido", color: "#FBBF24" },
];

export function getRankTitle(level: number): { minLevel: number; title: string; color: string } {
  return [...RANK_TITLES].reverse().find((r) => level >= r.minLevel) ?? RANK_TITLES[0];
}

export function getNextRankTitle(level: number): { minLevel: number; title: string; color: string } | null {
  const sortedAsc = [...RANK_TITLES].sort((a, b) => a.minLevel - b.minLevel);
  return sortedAsc.find((r) => r.minLevel > level) ?? null;
}
