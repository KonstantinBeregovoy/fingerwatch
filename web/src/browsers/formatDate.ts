const FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  // The server and the browser must give the same day.
  timeZone: 'UTC',
});

/** 2026-12-30 → 30 December 2026 */
export const formatDate = (date: string) => FORMAT.format(new Date(date));
