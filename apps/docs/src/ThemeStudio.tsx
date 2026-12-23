import { useEffect, useRef, useState } from 'react';
import { Button, IconButton, Popover, ToggleGroup } from '@radishintelligence/radish-ui-react';
import { Check, Copy, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { Locale, Preferences, Translate } from './model';
import { copyText } from './CopyButton';

export type AccentPreset = 'jade' | 'slate' | 'cobalt' | 'amber';
export type RadiusPreset = 'none' | 'sm' | 'md' | 'lg' | 'full';

export const accentPresets: readonly { value: AccentPreset; zh: string; en: string; swatch: string }[] = [
  { value: 'jade', zh: '青玉', en: 'Jade', swatch: '#157A5B' },
  { value: 'slate', zh: '深墨', en: 'Slate', swatch: '#18211E' },
  { value: 'cobalt', zh: '钴蓝', en: 'Cobalt', swatch: '#235FD1' },
  { value: 'amber', zh: '琥珀', en: 'Amber', swatch: '#A85207' },
];

export const radiusPresets: readonly { value: RadiusPreset; label: string }[] = [
  { value: 'none', label: '0' },
  { value: 'sm', label: 'sm' },
  { value: 'md', label: 'md' },
  { value: 'lg', label: 'lg' },
  { value: 'full', label: 'pill' },
];

export interface ThemeStudioProps {
  theme: Preferences['theme'];
  accent: AccentPreset;
  radius: RadiusPreset;
  density: Preferences['density'];
  locale: Locale;
  onThemeChange(next: Preferences['theme']): void;
  onAccentChange(next: AccentPreset): void;
  onRadiusChange(next: RadiusPreset): void;
  onDensityChange(next: Preferences['density']): void;
  onLocaleChange(next: Locale): void;
  onReset(): void;
  t: Translate;
  className?: string;
}

export function ThemeStudio({
  theme,
  accent,
  radius,
  density,
  locale,
  onThemeChange,
  onAccentChange,
  onRadiusChange,
  onDensityChange,
  onLocaleChange,
  onReset,
  t,
  className = '',
}: ThemeStudioProps) {
  const [copied, setCopied] = useState(false);
  const studioRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const isDefault = accent === 'jade' && radius === 'md' && density === 'standard' && theme === 'system';
  const snippetAttrs = [
    theme !== 'system' ? `theme="${theme}"` : '',
    accent !== 'jade' ? `accent="${accent}"` : '',
    radius !== 'md' ? `radius="${radius}"` : '',
    density !== 'standard' ? `density="${density}"` : '',
  ].filter(Boolean).join(' ');
  const snippet = `<Theme${snippetAttrs ? ` ${snippetAttrs}` : ''}>`;

  async function handleCopy() {
    try {
      await copyText(snippet);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable outside secure contexts.
    }
  }

  return <Popover
    align="start"
    sideOffset={8}
    ariaLabel={t('Theme Studio 主题工作室', 'Theme Studio')}
    trigger={
      <IconButton
        className={`theme-studio-trigger ${className}`.trim()}
        label={t('打开 Theme Studio', 'Open Theme Studio')}
        title={t('Theme Studio（实时主题）', 'Theme Studio')}>
        <SlidersHorizontal />
      </IconButton>
    }>
    <div className="theme-studio" data-theme-studio ref={studioRef} tabIndex={-1}>
      <div className="theme-studio__head">
        <div>
          <strong>Theme Studio</strong>
          <span>{t('全站实时变量调试', 'Live semantic token tuning')}</span>
        </div>
        <Button size="sm" variant="ghost" disabled={isDefault} onClick={() => {
          onReset();
          studioRef.current?.focus({ preventScroll: true });
        }} aria-label={t('恢复默认主题', 'Reset theme defaults')}>
          <RotateCcw size={13} aria-hidden="true" />{t('重置', 'Reset')}
        </Button>
      </div>

      <div className="theme-studio__group">
        <span className="theme-studio__label">{t('主题色', 'Accent')}<code>data-rd-accent</code></span>
        <div className="theme-studio__accents" role="radiogroup" aria-label={t('选择主题色预设', 'Select accent preset')}>
          {accentPresets.map(item => {
            const active = accent === item.value;
            return <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={active}
              className={`theme-studio__accent-btn${active ? ' is-active' : ''}`}
              onClick={() => onAccentChange(item.value)}>
              <span className="theme-studio__dot" style={{ background: item.swatch }} aria-hidden="true" />
              <span>{t(item.zh, item.en)}</span>
            </button>;
          })}
        </div>
      </div>

      <div className="theme-studio__group">
        <span className="theme-studio__label">{t('外观', 'Appearance')}</span>
        <ToggleGroup
          type="single"
          size="sm"
          label={t('切换外观模式', 'Switch appearance mode')}
          value={theme}
          onValueChange={value => { if (value) onThemeChange(value as Preferences['theme']); }}
          items={[
            { value: 'light', label: t('浅色', 'Light') },
            { value: 'dark', label: t('深色', 'Dark') },
            { value: 'system', label: t('系统', 'System') },
          ]}
        />
      </div>

      <div className="theme-studio__group">
        <span className="theme-studio__label">{t('圆角', 'Radius')}<code>data-rd-radius</code></span>
        <ToggleGroup
          type="single"
          size="sm"
          label={t('切换全局圆角', 'Switch global radius')}
          value={radius}
          onValueChange={value => { if (value) onRadiusChange(value as RadiusPreset); }}
          items={radiusPresets.map(item => ({ value: item.value, label: item.label }))}
        />
      </div>

      <div className="theme-studio__group">
        <span className="theme-studio__label">{t('密度', 'Density')}</span>
        <ToggleGroup
          type="single"
          size="sm"
          label={t('切换界面密度', 'Switch interface density')}
          value={density}
          onValueChange={value => { if (value) onDensityChange(value as Preferences['density']); }}
          items={[
            { value: 'compact', label: t('紧凑', 'Compact') },
            { value: 'standard', label: t('标准', 'Standard') },
            { value: 'spacious', label: t('宽松', 'Spacious') },
          ]}
        />
      </div>

      <div className="theme-studio__group">
        <span className="theme-studio__label">{t('语言', 'Language')}</span>
        <ToggleGroup
          type="single"
          size="sm"
          label={t('切换站点语言', 'Switch site language')}
          value={locale}
          onValueChange={value => { if (value) onLocaleChange(value as Locale); }}
          items={[
            { value: 'zh-CN', label: '中文' },
            { value: 'en', label: 'English' },
          ]}
        />
      </div>

      <div className="theme-studio__footer">
        <code className="theme-studio__code">{snippet}</code>
        <Button size="sm" variant="secondary" onClick={handleCopy}>
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          {copied ? t('已复制', 'Copied') : t('复制标签', 'Copy')}
        </Button>
      </div>
    </div>
  </Popover>;
}
