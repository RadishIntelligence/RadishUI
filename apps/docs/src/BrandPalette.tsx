import { useState } from 'react';
import { Card, Section, Theme, ToggleGroup, toast } from '@radishintelligence/radish-ui-react';
import { Copy, Moon, Sun } from 'lucide-react';
import { copyText } from './CopyButton';
import { BrandArt } from './BrandMark';
import { BrandMotionSpecimen } from './BrandMotionSpecimen';
import type { Translate } from './model';

// Candidate artwork colors only. No theme or semantic token is written by this preview.
const palette = {
  ivory: { hex: '#F3EBDD', zh: '暖象牙白', en: 'Warm ivory' },
  ink: { hex: '#29483E', zh: '温润墨绿', en: 'Ink green' },
  leaf: { hex: '#83AD68', zh: '自然叶绿', en: 'Leaf green' },
  jade: { hex: '#527F69', zh: '灰玉绿', en: 'Muted jade' },
  orange: { hex: '#F28B48', zh: '柔和胡萝卜橙', en: 'Carrot orange' },
  cream: { hex: '#FFFAF1', zh: '浅奶油色', en: 'Light cream' },
  slate: { hex: '#202939', zh: '深蓝灰色', en: 'Deep slate' },
} as const;

const samples = [
  { theme: 'light', ink: palette.ink, ground: palette.cream, Icon: Sun },
  { theme: 'dark', ink: palette.ivory, ground: palette.slate, Icon: Moon },
] as const;

const colors = Object.values(palette);

export function BrandPalette({ t }: { t: Translate }) {
  const [backdrop, setBackdrop] = useState('brand');

  async function copy(value: string) {
    try {
      await copyText(value);
      toast.success(value.includes('\n') ? t('已复制七个色值', 'Copied all seven colors') : t(`已复制 ${value}`, `Copied ${value}`));
    } catch {
      toast.error(t('无法访问剪贴板，请手动复制色值。', 'Clipboard unavailable. Copy the value manually.'));
    }
  }

  return <Section id="brand-palette" className="brand-preview" eyebrow="01B / Brand preview" title={t('组织标识候选色', 'Proposed brand colors')}>
    <div className="brand-controls">
      <ToggleGroup
        label={t('标识预览底色', 'Brand preview background')}
        size="sm"
        value={backdrop}
        onValueChange={setBackdrop}
        items={[
          { value: 'brand', label: t('候选底色', 'Proposed') },
          { value: 'surface', label: t('界面底色', 'UI surface') },
        ]}
      />
    </div>
    <div className="foundation-theme-grid">
      {samples.map(({ theme, ink, ground, Icon }) => <Theme asChild theme={theme} key={theme}>
        <Card padding="none" className="brand-specimen">
          <div className="brand-print" style={{ color: ink.hex, backgroundColor: backdrop === 'brand' ? ground.hex : 'var(--rd-bg-surface)' }}>
            <div className="brand-print-label">
              <Icon size={15} aria-hidden="true" />
              {theme === 'light' ? t('浅色', 'Light') : t('深色', 'Dark')}
              <code>{backdrop === 'brand' ? ground.hex : '--rd-bg-surface'}</code>
            </div>
            <div className="brand-print-lockup">
              <BrandArt
                variant="joint"
                forcedTheme={theme}
                alt={t('RadishUI · 萝卜智能', 'RadishUI by Radish Intelligence')}
              />
            </div>
            <div className="brand-print-name">
              <span className="brand-print-caption">{t('09A 联合署名 · 图形色样', '09A Joint lockup · Artwork palette')}</span>
              <div className="brand-print-chips" aria-hidden="true">
                {[palette.jade, palette.leaf, palette.orange].map(color =>
                  <span key={color.hex} style={{ backgroundColor: color.hex }} />)}
              </div>
            </div>
          </div>
        </Card>
      </Theme>)}
    </div>
    <div className="brand-chips">
      {colors.map(({ hex, zh, en }) => <Card asChild key={hex} interactive padding="sm">
        <button type="button" className="brand-chip" onClick={() => copy(hex)} aria-label={t(`复制${zh} ${hex}`, `Copy ${en} ${hex}`)}>
          <span aria-hidden="true" style={{ backgroundColor: hex }} />
          <span>{t(zh, en)}<code>{hex}</code></span>
        </button>
      </Card>)}
      <Card asChild interactive padding="sm">
        <button type="button" className="brand-chip" onClick={() => copy(colors.map(color => color.hex).join('\n'))}>
          <Copy size={18} aria-hidden="true" /><span>{t('复制全部', 'Copy all')}<code>HEX × {colors.length}</code></span>
        </button>
      </Card>
    </div>
    <BrandMotionSpecimen t={t} />
  </Section>;
}
