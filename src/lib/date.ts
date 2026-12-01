// Dates come from the server as UTC ISO strings; display is Jalali in Tehran time.
const jalaliDateTime = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

/** "2026-12-01T10:30:00Z" → "۱۰ آذر ۱۴۰۵، ۱۴:۰۰" (Jalali, Tehran). Invalid input → "—". */
export function formatJalaliDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return "—"
  return jalaliDateTime.format(date)
}
