// Math difficulty stored locally (per device)
export type Difficulty = 1 | 2 | 3;
const KEY = "kkomatamjeong_difficulty";

export const getDifficulty = (): Difficulty => {
  const v = Number(localStorage.getItem(KEY));
  return v === 2 || v === 3 ? v : 1;
};

export const setDifficulty = (d: Difficulty) => {
  localStorage.setItem(KEY, String(d));
};

export type Op = "+" | "-" | "×";
export type Problem = { a: number; b: number; op: Op; answer: number };

export function makeProblem(level: Difficulty): Problem {
  const ops: Op[] = level === 1 ? ["+"] : level === 2 ? ["+", "-"] : ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  if (op === "+") {
    const a = Math.floor(Math.random() * 10) + 1;
    const b = Math.floor(Math.random() * 10) + 1;
    return { a, b, op, answer: a + b };
  }
  if (op === "-") {
    const a = Math.floor(Math.random() * 15) + 5;
    const b = Math.floor(Math.random() * a) + 1;
    return { a, b, op, answer: a - b };
  }
  // ×
  const a = Math.floor(Math.random() * 8) + 2; // 2~9
  const b = Math.floor(Math.random() * 8) + 2;
  return { a, b, op, answer: a * b };
}
