"use client";

import { Settings as SettingsIcon, X } from "lucide-react";
import { useRef } from "react";
import { Switch } from "@/components/ui/switch";
import {
  defaultSettings,
  updateSettings,
  useSettings,
  useSystemReducedMotion,
  type Settings,
} from "@/lib/settings";
import { playCue } from "@/lib/sound";

const themes = [
  { value: "dark", label: "Dark", swatch: "border border-muted bg-black" },
  { value: "light", label: "Light", swatch: "border border-muted bg-white" },
] as const;

const accents = [
  { value: "cyan", label: "Blue", swatch: "bg-(--cyan)" },
  { value: "amber", label: "Orange", swatch: "bg-(--amber)" },
] as const;

export function SettingsDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const settings = useSettings();
  const systemReduced = useSystemReducedMotion();

  const change = (patch: Partial<Settings>) => {
    updateSettings(patch);
    playCue("tick");
  };

  return (
    <>
      <button
        type="button"
        aria-label="Open settings"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          playCue("tick");
        }}
        className="grid size-11 place-items-center text-muted transition-colors hover:text-accent focus-visible:-outline-offset-4"
      >
        <SettingsIcon aria-hidden className="size-5" strokeWidth={1.6} />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="settings-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="settings-dialog fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm border-l border-line bg-panel text-ink"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-14 items-center justify-between border-b border-line pr-2 pl-5">
            <h2 id="settings-title" className="font-display text-lg">
              Settings
            </h2>
            <button
              type="button"
              aria-label="Close settings"
              onClick={() => dialog.current?.close()}
              className="grid size-11 place-items-center text-muted transition-colors hover:text-accent focus-visible:-outline-offset-4"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div className="divide-y divide-line border-b border-line">
            <Switch
              label="CRT effect"
              hint="Scanlines and darkened screen edges"
              checked={settings.crt}
              onChange={(crt) => change({ crt })}
            />
            <Switch
              label="Film grain"
              hint="Fine texture over the page"
              checked={settings.grain}
              onChange={(grain) => change({ grain })}
            />
            <Switch
              label="Animation"
              hint={
                systemReduced
                  ? "Your device asks for reduced motion, so animation stays off"
                  : "Identity scan, transitions and smooth scrolling"
              }
              checked={settings.motion}
              onChange={(motion) => change({ motion })}
            />
            <Switch
              label="Sound"
              hint="Short tones when you use controls"
              checked={settings.sound}
              onChange={(sound) => change({ sound })}
            />
          </div>

          <Choice
            legend="Theme"
            name="theme"
            options={themes}
            value={settings.theme}
            onChange={(theme) => change({ theme })}
          />
          <Choice
            legend="Accent colour"
            name="accent"
            options={accents}
            value={settings.accent}
            onChange={(accent) => change({ accent })}
          />

          <div className="mt-auto border-t border-line p-5">
            <button
              type="button"
              onClick={() => change(defaultSettings)}
              className="min-h-11 w-full border border-line font-display text-sm transition-colors hover:border-accent hover:text-accent"
            >
              Restore defaults
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}

type ChoiceProps<Value extends string> = {
  legend: string;
  name: string;
  options: readonly { value: Value; label: string; swatch: string }[];
  value: Value;
  onChange: (value: Value) => void;
};

function Choice<Value extends string>({ legend, name, options, value, onChange }: ChoiceProps<Value>) {
  return (
    <fieldset className="px-5 pt-5 last-of-type:pb-5">
      <legend className="float-left mb-3 font-display text-[0.9375rem]">{legend}</legend>
      <div className="clear-both grid grid-cols-2 gap-3">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-12 cursor-pointer items-center gap-3 border border-line px-4 transition-colors hover:border-muted has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span aria-hidden className={`size-3.5 ${option.swatch}`} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
