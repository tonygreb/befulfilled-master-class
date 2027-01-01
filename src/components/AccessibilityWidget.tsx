import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

type TextSize = "normal" | "lg" | "xl";

type A11ySettings = {
  text: TextSize;
  contrast: boolean;
  readable: boolean;
  links: boolean;
  reduce: boolean;
};

const STORAGE_KEY = "bfmc-a11y-settings";
const DEFAULTS: A11ySettings = {
  text: "normal",
  contrast: false,
  readable: false,
  links: false,
  reduce: false,
};

type ToggleKey = "contrast" | "readable" | "links" | "reduce";

const TOGGLES: { key: ToggleKey; label: string }[] = [
  { key: "contrast", label: "High Contrast" },
  { key: "readable", label: "Readable Font" },
  { key: "links", label: "Highlight Links" },
  { key: "reduce", label: "Reduce Motion" },
];

const TEXT_SIZES: { value: TextSize; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "lg", label: "Large" },
  { value: "xl", label: "Extra Large" },
];

function loadSettings(): A11ySettings {
  const next: A11ySettings = { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return next;
    const saved = JSON.parse(raw) as Partial<A11ySettings>;
    if (saved.text === "lg" || saved.text === "xl" || saved.text === "normal") next.text = saved.text;
    for (const key of ["contrast", "readable", "links", "reduce"] as ToggleKey[]) {
      if (typeof saved[key] === "boolean") next[key] = saved[key] as boolean;
    }
  } catch {
    // Fall back to defaults
  }
  return next;
}

function applySettings(st: A11ySettings) {
  const root = document.documentElement;
  root.classList.toggle("bfmc-a11y-text-lg", st.text === "lg");
  root.classList.toggle("bfmc-a11y-text-xl", st.text === "xl");
  if (st.text === "lg") root.style.zoom = "1.15";
  else if (st.text === "xl") root.style.zoom = "1.3";
  else root.style.zoom = "";
  root.classList.toggle("bfmc-a11y-contrast", st.contrast);
  root.classList.toggle("bfmc-a11y-readable", st.readable);
  root.classList.toggle("bfmc-a11y-links", st.links);
  root.classList.toggle("bfmc-a11y-reduce", st.reduce);
}

export default function AccessibilityWidget() {
  const [settings, setSettings] = useState<A11ySettings>(loadSettings);
  const [open, setOpen] = useState(false);
  const tabRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    applySettings(settings);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }, [settings]);

  const closePanel = useCallback(() => {
    setOpen(false);
    const target = lastFocus.current ?? tabRef.current;
    window.setTimeout(() => target?.focus(), 0);
  }, []);

  const openPanel = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
    window.setTimeout(() => closeRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closePanel]);

  useEffect(() => {
    const onOpen = () => openPanel();
    window.addEventListener("bfmc-open-a11y", onOpen);
    return () => window.removeEventListener("bfmc-open-a11y", onOpen);
  }, [openPanel]);

  return (
    <>
      <button
        ref={tabRef}
        type="button"
        className="bfmc-a11y-tab"
        aria-label="Open accessibility options"
        aria-expanded={open}
        aria-controls="bfmc-a11y-panel"
        onClick={openPanel}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
          <circle cx="12" cy="5.5" r="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 9.5h15M12 9.5v5.5m0 0-3 5m3-5 3 5" />
        </svg>
      </button>

      <div className="bfmc-a11y-backdrop" hidden={!open} onClick={closePanel} aria-hidden="true" />

      <div
        id="bfmc-a11y-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bfmc-a11y-title"
        className="bfmc-a11y-panel"
        hidden={!open}
      >
        <div className="bfmc-a11y-head">
          <h2 id="bfmc-a11y-title" className="bfmc-a11y-title">
            Accessibility
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="bfmc-a11y-close"
            aria-label="Close accessibility options"
            onClick={closePanel}
          >
            ×
          </button>
        </div>

        <fieldset className="bfmc-a11y-group">
          <legend className="bfmc-a11y-label">Text Size</legend>
          <div className="bfmc-a11y-seg">
            {TEXT_SIZES.map((item) => (
              <button
                key={item.value}
                type="button"
                aria-pressed={settings.text === item.value}
                onClick={() => setSettings((prev) => ({ ...prev, text: item.value }))}
              >
                {item.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="bfmc-a11y-group">
          <span className="bfmc-a11y-label">Display</span>
          {TOGGLES.map((item) => (
            <button
              key={item.key}
              type="button"
              className="bfmc-a11y-toggle"
              aria-pressed={settings[item.key]}
              onClick={() => setSettings((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
            >
              <span>{item.label}</span>
              <span className="bfmc-a11y-state">{settings[item.key] ? "On" : "Off"}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="bfmc-a11y-reset"
          onClick={() => setSettings({ ...DEFAULTS })}
        >
          Reset Accessibility Settings
        </button>

        <Link to="/accessibility" className="bfmc-a11y-link" onClick={closePanel}>
          Read Accessibility Statement
        </Link>
      </div>
    </>
  );
}
