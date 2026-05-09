import type { Difficulty } from "@/lib/difficulty";

// Base reward per cleared episode (~1 item per episode).
// Difficulty bonus: 1x / 1.3x / 1.6x.
export const rewardForEpisode = (correct: number, total: number, difficulty: Difficulty, won: boolean): number => {
  const base = 100;
  const accuracy = total > 0 ? correct / total : 0;
  const winBonus = won ? 50 : 0;
  const accuracyBonus = Math.round(accuracy * 30);
  const mult = difficulty === 1 ? 1 : difficulty === 2 ? 1.3 : 1.6;
  return Math.round((base + winBonus + accuracyBonus) * mult);
};
