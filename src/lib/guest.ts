// Guest mode local storage helpers
export type GuestProfile = { nickname: string; age: number; characterId: string };

const KEY = "kkomatamjeong_guest_profile";

export const getGuestProfile = (): GuestProfile | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as GuestProfile) : null;
  } catch {
    return null;
  }
};

export const setGuestProfile = (p: GuestProfile) => {
  localStorage.setItem(KEY, JSON.stringify(p));
};

export const isGuestMode = () => localStorage.getItem("kkomatamjeong_guest") === "1";
export const enterGuestMode = () => localStorage.setItem("kkomatamjeong_guest", "1");
export const exitGuestMode = () => {
  localStorage.removeItem("kkomatamjeong_guest");
  localStorage.removeItem(KEY);
};
