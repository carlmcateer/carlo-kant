/** "in 5 minutes", "in 2 hours", "in 3 days" */
export function timeUntil(date: Date, now: Date): string {
  const minutes = Math.max(1, Math.ceil((date.getTime() - now.getTime()) / 60_000));
  const format = new Intl.RelativeTimeFormat("en", { numeric: "always" });
  if (minutes < 60) return format.format(minutes, "minute");
  if (minutes < 60 * 24) return format.format(Math.round(minutes / 60), "hour");
  return format.format(Math.round(minutes / 60 / 24), "day");
}
