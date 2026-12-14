import { useState } from "react";
import { Command } from "@heroui-pro/react/command";
import { Icon } from "@iconify/react/offline";
import { ROUTES, type Route } from "../../lib/useHashRoute";
import { copyText } from "../../lib/clipboard";
import { useTemperature } from "../../lib/units";
import "../../styles/pro-command.css";

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onToggleTheme: () => void;
  onNavigate: (route: Route) => void;
  repoUrl: string;
  liveUrl: string;
}

/** ⌘K / Ctrl-K command palette. Renders into a portal via Command.Backdrop. */
export function CommandPalette({ open, onOpenChange, onToggleTheme, onNavigate, repoUrl, liveUrl }: CommandPaletteProps) {
  const [copyError, setCopyError] = useState(false);
  const temperature = useTemperature();
  const otherUnit = temperature.unit === "C" ? "°F" : "°C";
  // ⌘K is owned by App, which holds the open state and now keeps this palette
  // mounted so React Aria can restore focus on close. A second listener here
  // would fire on the same press.

  const go = (r: Route) => {
    onNavigate(r);
    onOpenChange(false);
  };
  const openUrl = (url: string) => {
    window.open(url, "_blank", "noreferrer");
    onOpenChange(false);
  };

  return (
    <Command>
      <Command.Backdrop isOpen={open} onOpenChange={onOpenChange} variant="blur">
        <Command.Container size="md">
          <Command.Dialog>
            <Command.InputGroup>
              <Command.InputGroup.Prefix>
                <Icon icon="solar:magnifer-linear" className="size-4 text-muted" aria-hidden="true" />
              </Command.InputGroup.Prefix>
              <Command.InputGroup.Input placeholder="Go to a view, open links, toggle theme or units…" />
              <Command.InputGroup.ClearButton />
            </Command.InputGroup>
            <Command.List>
              <Command.Group heading="Views">
                {ROUTES.map((r) => (
                  <Command.Item key={r.id} textValue={r.label} onAction={() => go(r.id)}>
                    <Icon icon={r.icon} className="size-4 text-muted" aria-hidden="true" />
                    <span>{r.label}</span>
                  </Command.Item>
                ))}
                <Command.Item
                  textValue="M1 paper trial"
                  onAction={() => { window.location.hash = "#/lab/m1"; onOpenChange(false); }}
                >
                  <Icon icon="solar:test-tube-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>M1 paper trial</span>
                </Command.Item>
              </Command.Group>
              <Command.Group heading="Actions">
                <Command.Item textValue="Toggle theme" onAction={() => { onToggleTheme(); onOpenChange(false); }}>
                  <Icon icon="solar:moon-stars-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>Toggle light / dark</span>
                </Command.Item>
                <Command.Item
                  textValue={`Show temperatures in ${otherUnit} Celsius Fahrenheit units`}
                  onAction={() => { temperature.toggle(); onOpenChange(false); }}
                >
                  <Icon icon="solar:temperature-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>Show temperatures in {otherUnit}</span>
                </Command.Item>
                <Command.Item
                  textValue="Copy flagship SFO market ticker"
                  onAction={async () => {
                    const copied = await copyText("KXHIGHTSFO");
                    setCopyError(!copied);
                    if (copied) onOpenChange(false);
                  }}
                >
                  <Icon icon="solar:copy-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>Copy flagship ticker (SFO)</span>
                </Command.Item>
              </Command.Group>
              <Command.Group heading="Links">
                <Command.Item textValue="Open the public site" onAction={() => openUrl(liveUrl)}>
                  <Icon icon="solar:square-top-down-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>Open the public site</span>
                </Command.Item>
                <Command.Item textValue="View source on GitHub" onAction={() => openUrl(repoUrl)}>
                  <Icon icon="solar:code-square-linear" className="size-4 text-muted" aria-hidden="true" />
                  <span>View source on GitHub</span>
                </Command.Item>
              </Command.Group>
            </Command.List>
            <p role="status" aria-live="polite" className={copyError ? "px-3 pb-3 text-xs text-danger" : "sr-only"}>
              {copyError ? "Couldn't copy the ticker. Select KXHIGHTSFO and copy it manually." : ""}
            </p>
          </Command.Dialog>
        </Command.Container>
      </Command.Backdrop>
    </Command>
  );
}
