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
            ? "whitespace-nowrap text-xs font-medium text-bf-ice/80"
            : "mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-bf-ice/80"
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
            ? "rounded-xl border border-white/15 bg-[#121824] px-3 py-1.5 text-sm text-cream focus:border-bf-blue-bright focus:outline-none"
            : "w-full rounded-xl border border-white/15 bg-[#121824] px-4 py-3 text-sm text-cream focus:border-bf-blue-bright focus:outline-none"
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
