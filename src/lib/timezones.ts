export const COMMON_TIMEZONES: { value: string; label: string }[] = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Phoenix", label: "Arizona (MST)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HST)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central Europe (CET)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
];

export function detectBrowserTimeZone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && typeof tz === "string") return tz;
  } catch {
    // Fallback
  }
  return "America/Denver";
}

export function timeZoneOptions(selected: string): { value: string; label: string }[] {
  if (COMMON_TIMEZONES.some((o) => o.value === selected)) return COMMON_TIMEZONES;
  return [{ value: selected, label: selected.replaceAll("_", " ") }, ...COMMON_TIMEZONES];
}
