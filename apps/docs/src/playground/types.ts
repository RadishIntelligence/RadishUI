import type { ReactNode } from 'react';
import type { Locale } from '../model';

export type ControlValue = string | number | boolean;
export type PlaygroundState = Record<string, ControlValue>;

export type ControlDef =
  | { key: string; kind: 'select'; zh: string; en: string; options: readonly { value: string; label: string }[] }
  | { key: string; kind: 'boolean'; zh: string; en: string }
  | { key: string; kind: 'text'; zh: string; en: string }
  | { key: string; kind: 'number'; zh: string; en: string; min: number; max: number; step?: number };

export interface PlaygroundSpec {
  defaults: PlaygroundState;
  controls: readonly ControlDef[];
  render(
    state: PlaygroundState,
    setState: (patch: Partial<PlaygroundState>) => void,
    locale: Locale,
  ): ReactNode;
  formatCode(state: PlaygroundState): string;
}

export function propsToJsx(
  entries: readonly [string, ControlValue | undefined, ControlValue?][],
): string {
  const parts: string[] = [];
  for (const [name, value, def] of entries) {
    if (value === undefined || value === def) continue;
    if (typeof value === 'boolean') {
      if (value) parts.push(name);
      else parts.push(`${name}={false}`);
    } else if (typeof value === 'number') {
      parts.push(`${name}={${value}}`);
    } else {
      parts.push(`${name}="${value.replace(/"/g, '&quot;')}"`);
    }
  }
  return parts.length ? ` ${parts.join(' ')}` : '';
}
