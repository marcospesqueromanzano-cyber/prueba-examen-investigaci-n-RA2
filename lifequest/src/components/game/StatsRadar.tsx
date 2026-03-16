"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { CATEGORY_ICONS, CATEGORY_LABELS } from "@/lib/constants";
import type { User } from "@/types";

interface StatsRadarProps {
  user: Pick<User, "statFitness" | "statMind" | "statSocial" | "statCareer" | "statCreative" | "statWellness">;
}

export function StatsRadar({ user }: StatsRadarProps) {
  const maxStat = Math.max(
    user.statFitness,
    user.statMind,
    user.statSocial,
    user.statCareer,
    user.statCreative,
    user.statWellness,
    100
  );

  const data = [
    { subject: `${CATEGORY_ICONS.FITNESS} ${CATEGORY_LABELS.FITNESS}`,   value: user.statFitness },
    { subject: `${CATEGORY_ICONS.MIND} ${CATEGORY_LABELS.MIND}`,         value: user.statMind },
    { subject: `${CATEGORY_ICONS.SOCIAL} ${CATEGORY_LABELS.SOCIAL}`,     value: user.statSocial },
    { subject: `${CATEGORY_ICONS.CAREER} ${CATEGORY_LABELS.CAREER}`,     value: user.statCareer },
    { subject: `${CATEGORY_ICONS.CREATIVE} ${CATEGORY_LABELS.CREATIVE}`, value: user.statCreative },
    { subject: `${CATEGORY_ICONS.WELLNESS} ${CATEGORY_LABELS.WELLNESS}`, value: user.statWellness },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="#2A2A3E" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#64748B", fontSize: 11, fontFamily: "Exo 2, sans-serif" }}
        />
        <Radar
          name="Stats"
          dataKey="value"
          stroke="#00F0FF"
          fill="#00F0FF"
          fillOpacity={0.15}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
