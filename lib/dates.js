// Date helpers. We build YYYY-MM-DD from local date parts on purpose:
// toISOString() converts to UTC, which shifts dates by a day in Sri Lanka (UTC+5:30).

export function toYMD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Monday of the week that contains `date`
export function getMonday(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day));
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatDay(date) {
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function formatRange(start) {
  const end = addDays(start, 6);
  const opts = { day: "numeric", month: "short" };
  return `${start.toLocaleDateString("en-GB", opts)} – ${end.toLocaleDateString("en-GB", {
    ...opts,
    year: "numeric",
  })}`;
}

// MySQL DECIMAL values arrive as strings like "500.00" → "500"
export function formatQty(q) {
  if (q === null || q === undefined || q === "") return "";
  return String(parseFloat(q));
}
