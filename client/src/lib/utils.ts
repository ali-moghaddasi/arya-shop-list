import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getAvatarUrl(seed: string): string {
  const styles = ["micah", "lorelei", "notionists", "avataaars", "big-smile", "personas"];
  const styleIndex = seed.charCodeAt(0) % styles.length;
  const style = styles[styleIndex];
  const bg = ["b6e3f4", "c0aede", "ffd5dc", "d1f4d0", "ffe4b5"][seed.charCodeAt(1) % 5];
  return `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=${bg}`;
}

export const PRESET_AVATARS = Array.from({ length: 18 }, (_, i) => `preset${i + 1}`);

export const UNITS = ["کیلوگرم", "گرم", "عدد", "بسته", "لیتر", "میلی‌لیتر", "متر", "سانتی‌متر"];

export function toFarsiNumber(n: number): string {
  const farsi = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(n).replace(/\d/g, (d) => farsi[parseInt(d)]);
}
