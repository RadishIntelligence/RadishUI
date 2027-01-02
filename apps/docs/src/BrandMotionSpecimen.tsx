import { useEffect, useRef, useState } from 'react';
import { Button, Card, Tag } from '@radishintelligence/radish-ui-react';
import { Play, Sparkles } from 'lucide-react';
import kadaLightRaw from './assets/motion/kada-light.svg?raw';
import kadaDarkRaw from './assets/motion/kada-dark.svg?raw';
import sistersLightRaw from './assets/motion/sisters-light.svg?raw';
import sistersDarkRaw from './assets/motion/sisters-dark.svg?raw';
import visorAtlas from './assets/motion/visor-128.png';
import motionData from './assets/motion/motion.json';
import type { Translate } from './model';

const KADA_IDS = motionData.ids as readonly string[];
const KADA_EN: Record<string, string> = {
  sleep: 'Sleep',
  awake: 'Awake',
  seek: 'Seek',
  wink: 'Wink',
  done: 'Done',
  love: 'Love',
};
const ATLAS = motionData.atlases[0];
const ATLAS_COLS = ATLAS.cols;
const ATLAS_ROWS = Math.ceil(ATLAS.count / ATLAS_COLS);

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function smoothstep(t: number) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function useResolvedTheme() {
  const [dark, setDark] = useState(() => (
    typeof document !== 'undefined' && document.documentElement.dataset.rdTheme === 'dark'
  ));
  useEffect(() => {
    const sync = () => setDark(document.documentElement.dataset.rdTheme === 'dark');
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-rd-theme'] });
    sync();
    return () => observer.disconnect();
  }, []);
  return dark;
}

function KadaMotionCard({ dark, t }: { dark: boolean; t: Translate }) {
  const [exprIndex, setExprIndex] = useState(1); // default: awake
  const [framePos, setFramePos] = useState(() => motionData.keys[1]);
  const [playing, setPlaying] = useState(false);
  const rafRef = useRef(0);
  const shellRef = useRef<HTMLDivElement>(null);

  const stop = (targetIndex: number) => {
    cancelAnimationFrame(rafRef.current);
    setPlaying(false);
    setFramePos(motionData.keys[targetIndex]);
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) stop(exprIndex);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [exprIndex]);

  const tileIndex = ATLAS.seq[exprIndex][framePos] ?? ATLAS.seq[1][motionData.keys[1]];
  const col = tileIndex % ATLAS_COLS;
  const row = Math.floor(tileIndex / ATLAS_COLS);
  const bgX = ATLAS_COLS > 1 ? (col / (ATLAS_COLS - 1)) * 100 : 0;
  const bgY = ATLAS_ROWS > 1 ? (row / (ATLAS_ROWS - 1)) * 100 : 0;

  useEffect(() => {
    const sw = shellRef.current?.querySelector<SVGRectElement>('[data-part="switch"]');
    if (!sw) return;
    const isSleepGreen = exprIndex === 0
      && framePos >= motionData.shell.switch.sleepFirst
      && framePos <= motionData.shell.switch.sleepLast;
    sw.setAttribute('fill', isSleepGreen ? motionData.shell.switch.sleepFill : motionData.shell.switch.fill);
  }, [dark, exprIndex, framePos]);

  function playExpression(nextIndex: number) {
    cancelAnimationFrame(rafRef.current);
    setExprIndex(nextIndex);
    if (prefersReducedMotion()) {
      setPlaying(false);
      setFramePos(motionData.keys[nextIndex]);
      return;
    }
    setPlaying(true);
    setFramePos(0);
    const start = performance.now();
    const tick = (now: number) => {
      const step = Math.floor((now - start) / motionData.frameMs);
      if (step >= motionData.frames) {
        setPlaying(false);
        setFramePos(motionData.keys[nextIndex]);
        return;
      }
      setFramePos(step);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  return (
    <Card padding="md" className="brand-motion-card">
      <div className="brand-motion-card__head">
        <h3>{t('咔嗒面罩表情（6 态）', 'Kada visor expressions (6 states)')}</h3>
        <Tag>10B · 40f / 80ms</Tag>
      </div>
      <div className="brand-motion-stage">
        <div className="brand-kada-shell" ref={shellRef} aria-hidden="true">
          <div
            className="brand-kada-svg"
            dangerouslySetInnerHTML={{ __html: dark ? kadaDarkRaw : kadaLightRaw }}
          />
          <div
            className="brand-kada-visor"
            style={{
              backgroundImage: `url(${visorAtlas})`,
              backgroundSize: `${ATLAS_COLS * 100}% ${ATLAS_ROWS * 100}%`,
              backgroundPosition: `${bgX}% ${bgY}%`,
            }}
          />
        </div>
        <div className="brand-motion-meta">
          <strong>
            {t(motionData.names[exprIndex], KADA_EN[KADA_IDS[exprIndex]] ?? KADA_IDS[exprIndex])}
            {playing ? ` · ${framePos + 1}/${motionData.frames}` : ''}
          </strong>
          <p>{motionData.notes[exprIndex]}</p>
        </div>
      </div>
      <div className="brand-motion-actions" role="group" aria-label={t('选择咔嗒表情', 'Choose Kada expression')}>
        {KADA_IDS.map((id, idx) => (
          <Button
            key={id}
            size="sm"
            variant={idx === exprIndex ? 'soft' : 'secondary'}
            onClick={() => playExpression(idx)}
          >
            {t(motionData.names[idx], KADA_EN[id] ?? id)}
          </Button>
        ))}
      </div>
    </Card>
  );
}

function SistersMotionCard({ dark, t }: { dark: boolean; t: Translate }) {
  const [playing, setPlaying] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const hostRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  const applyStrength = (strength: number) => {
    const svg = hostRef.current?.querySelector('svg');
    if (!svg) return;
    const [txMax, tyMax] = motionData.sisters.translate;
    const degMax = motionData.sisters.degrees;
    const { left: leftAnchor, right: rightAnchor } = motionData.sisters.anchors;
    for (const side of ['left', 'right'] as const) {
      const sign = side === 'left' ? -1 : 1;
      const [ax, ay] = side === 'left' ? leftAnchor : rightAnchor;
      const tx = sign * txMax * strength;
      const ty = tyMax * strength;
      const deg = sign * degMax * strength;
      const transform = strength === 0
        ? ''
        : `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) rotate(${deg.toFixed(2)} ${ax} ${ay})`;
      svg.querySelectorAll<SVGElement>(`[data-side="${side}"]`).forEach(el => {
        if (transform) el.setAttribute('transform', transform);
        else el.removeAttribute('transform');
      });
    }
  };

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  function playLeafTouch() {
    cancelAnimationFrame(rafRef.current);
    if (prefersReducedMotion()) {
      applyStrength(0);
      setPlaying(false);
      setStatusNote(t('已遵循系统减少动效偏好，保持归位静止。', 'Reduced motion active: emblem stays settled.'));
      return;
    }
    setPlaying(true);
    setStatusNote('');
    const { timesMs, strengths, durationMs } = motionData.sisters;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= durationMs) {
        applyStrength(0);
        setPlaying(false);
        return;
      }
      let seg = 0;
      while (seg < timesMs.length - 2 && elapsed > timesMs[seg + 1]) seg += 1;
      const span = Math.max(1, timesMs[seg + 1] - timesMs[seg]);
      const p = smoothstep((elapsed - timesMs[seg]) / span);
      const strength = strengths[seg] + (strengths[seg + 1] - strengths[seg]) * p;
      applyStrength(strength);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  return (
    <Card padding="md" className="brand-motion-card">
      <div className="brand-motion-card__head">
        <h3>{t('萝卜姐妹碰叶徽记（D 案）', 'Radish Sisters leaf-touch emblem')}</h3>
        <Tag>10B · 960ms</Tag>
      </div>
      <div className="brand-motion-stage">
        <div
          className="brand-sisters-svg"
          ref={hostRef}
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: dark ? sistersDarkRaw : sistersLightRaw }}
        />
        <div className="brand-motion-meta">
          <strong>{playing ? t('碰叶归位中…', 'Touching leaves…') : t('单次触碰，归位静止', 'Single play, then settled')}</strong>
          <p>
            {statusNote || t(
              '440ms 碰叶、640ms 回弹、960ms 归位；组织署名仍固定使用咔嗒「醒来」。',
              '440ms touch, 640ms rebound, 960ms settle; org signatures stay on Kada “Awake”.',
            )}
          </p>
        </div>
      </div>
      <div className="brand-motion-actions">
        <Button size="sm" variant="secondary" onClick={playLeafTouch}>
          {playing ? <Sparkles /> : <Play />}
          {t('播放碰叶', 'Play leaf touch')}
        </Button>
      </div>
    </Card>
  );
}

export function BrandMotionSpecimen({ t }: { t: Translate }) {
  const dark = useResolvedTheme();
  return (
    <div className="brand-motion-grid">
      <KadaMotionCard dark={dark} t={t} />
      <SistersMotionCard dark={dark} t={t} />
    </div>
  );
}
