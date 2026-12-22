import type { Role, YearMonth } from "@/types/portfolio";

const NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Months since year 0, so any two dates can be subtracted */
export const toIndex = (ym: YearMonth) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + (m - 1);
};

export const dateToIndex = (d: Date) => d.getFullYear() * 12 + d.getMonth();

export const formatMonth = (i: number) => `${NAMES[i % 12]} ${Math.floor(i / 12)}`;

export const formatPeriod = ({ start, end }: Role) => {
  const s = toIndex(start);
  if (!end) return `${formatMonth(s)} to present`;
  const e = toIndex(end);
  const sameYear = Math.floor(s / 12) === Math.floor(e / 12);
  return `${sameYear ? NAMES[s % 12] : formatMonth(s)} to ${formatMonth(e)}`;
};

/** Counted the way LinkedIn does: both the first and the last month are included */
export const countMonths = ({ start, end }: Role, now: number) => (end ? toIndex(end) : now) - toIndex(start) + 1;

export const formatLength = (n: number) => {
  const years = Math.floor(n / 12);
  const months = n % 12;
  const plural = (v: number, unit: string) => `${v} ${unit}${v === 1 ? "" : "s"}`;
  return [years && plural(years, "year"), months && plural(months, "month")].filter(Boolean).join(" ");
};
