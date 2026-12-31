import compactLight from './assets/brand/compact-light.svg';
import compactDark from './assets/brand/compact-dark.svg';
import jointLight from './assets/brand/joint-light.svg';
import jointDark from './assets/brand/joint-dark.svg';
import verticalLight from './assets/brand/vertical-light.svg';
import verticalDark from './assets/brand/vertical-dark.svg';
import iconSmallLight from './assets/brand/icon-small-light.svg';
import iconSmallDark from './assets/brand/icon-small-dark.svg';
import sigBilingualLight from './assets/brand/sig-bilingual-light.svg';
import sigBilingualDark from './assets/brand/sig-bilingual-dark.svg';
import sigEnglishLight from './assets/brand/sig-english-light.svg';
import sigEnglishDark from './assets/brand/sig-english-dark.svg';

export type BrandVariant =
  | 'compact'
  | 'joint'
  | 'vertical'
  | 'icon-small'
  | 'sig-bilingual'
  | 'sig-english';

const assets: Record<BrandVariant, { light: string; dark: string; width: number; height: number }> = {
  compact: { light: compactLight, dark: compactDark, width: 143, height: 50 },
  joint: { light: jointLight, dark: jointDark, width: 479, height: 80 },
  vertical: { light: verticalLight, dark: verticalDark, width: 152, height: 163 },
  'icon-small': { light: iconSmallLight, dark: iconSmallDark, width: 32, height: 32 },
  'sig-bilingual': { light: sigBilingualLight, dark: sigBilingualDark, width: 200, height: 64 },
  'sig-english': { light: sigEnglishLight, dark: sigEnglishDark, width: 216, height: 48 },
};

export interface BrandArtProps {
  variant: BrandVariant;
  alt?: string;
  decorative?: boolean;
  forcedTheme?: 'light' | 'dark';
  className?: string;
}

export function BrandArt({
  variant,
  alt = '',
  decorative = false,
  forcedTheme,
  className = '',
}: BrandArtProps) {
  const { light, dark, width, height } = assets[variant];
  const resolvedAlt = decorative ? '' : alt;
  const ariaHidden = decorative ? true : undefined;

  if (forcedTheme) {
    return <span className={`brand-art ${className}`.trim()}>
      <img
        src={forcedTheme === 'dark' ? dark : light}
        width={width}
        height={height}
        alt={resolvedAlt}
        aria-hidden={ariaHidden}
        decoding="async"
      />
    </span>;
  }

  return <span className={`brand-art ${className}`.trim()}>
    <img
      className="brand-art__light"
      src={light}
      width={width}
      height={height}
      alt={resolvedAlt}
      aria-hidden={ariaHidden}
      decoding="async"
    />
    <img
      className="brand-art__dark"
      src={dark}
      width={width}
      height={height}
      alt={resolvedAlt}
      aria-hidden={ariaHidden}
      decoding="async"
    />
  </span>;
}
