import { timeZoneOptions } from "../lib/timezones";

type TimeZoneSelectProps = {
  id: string;
  value: string;
  onChange: (next: string) => void;
  label?: string;
  compact?: boolean;
};

export default function TimeZoneSelect({
  id,
  value,
  onChange,
  label = "Time Zone (for 7 AM weekly check-ins)",
  compact = false,
}: TimeZoneSelectProps) {
  const options = timeZoneOptions(value);
  return (
    <div className={compact ? "flex items-center gap-2" : ""}>
      <label
        htmlFor={id}
        className={
          compact
            ? "whitespace-nowrap text-xs font-medium text-muted"
            : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-muted"
        }
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={
          compact
            ? "rounded-xl border border-line bg-white px-3 py-1.5 text-sm text-ink focus:border-bf-blue focus:outline-none"
            : "bfmc-field"
        }
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
