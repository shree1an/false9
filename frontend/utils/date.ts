export function formatLocalDateYYYYMMDD(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getLocalSlotDateTime(baseDate: Date, timeOrIso: string): Date {
  // If it looks like an ISO datetime, use it directly.
  if (timeOrIso.includes("T")) {
    return new Date(timeOrIso);
  }

  // Expected "HH:mm" or "HH:mm:ss"
  const [hhStr, mmStr, ssStr] = timeOrIso.split(":");
  const hh = Number(hhStr ?? 0);
  const mm = Number(mmStr ?? 0);
  const ss = Number(ssStr ?? 0);

  const dt = new Date(baseDate);
  dt.setHours(hh, mm, ss, 0);
  return dt;
}

