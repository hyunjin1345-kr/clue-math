// Guest-mode state stored in localStorage. Mirrors DB tables.
const KEY = "kkomatamjeong_state_v1";

export type GuestState = {
  coins: number;
  cleared: string[];          // episode ids
  inventory: string[];        // item ids owned
  equipped: string[];         // item ids equipped
  scores: { gameId: string; score: number; at: number }[];
};

const DEFAULT: GuestState = { coins: 0, cleared: [], inventory: [], equipped: [], scores: [] };

export const readGuestState = (): GuestState => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT };
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch { return { ...DEFAULT }; }
};

export const writeGuestState = (s: GuestState) => {
  localStorage.setItem(KEY, JSON.stringify(s));
};

export const updateGuestState = (fn: (s: GuestState) => GuestState) => {
  const next = fn(readGuestState());
  writeGuestState(next);
  return next;
};
