import { useState } from 'react';
import {
  Button,
  CanvasStage,
  DescriptionList,
  FloatingPanel,
  FloatingRail,
  PanelWell,
  StatusBadge,
  Tag,
  type CanvasInspectorSide,
  type CanvasStageVariant,
  type FloatingPanelSurface,
  type FloatingPanelWidth,
  type FloatingRailItem,
  type FloatingRailPodTone,
} from '@radishintelligence/radish-ui-react';
import { Activity, Compass, Layers, Search } from 'lucide-react';
import type { Locale } from '../model';
import { propsToJsx, type PlaygroundSpec, type PlaygroundState } from './types';

const railItems: readonly FloatingRailItem[] = [
  { key: 'search', label: '检索', icon: <Search size={16} /> },
  { key: 'fit', label: '全图', icon: <Compass size={16} /> },
  { key: 'layers', label: '图层', icon: <Layers size={16} />, badge: '4' },
  { key: 'alerts', label: '告警', icon: <Activity size={16} />, dotTone: 'danger', dividerBefore: true },
];

function FloatingRailPlaygroundStage({ state, setState, locale }: {
  state: PlaygroundState;
  setState: (patch: Partial<PlaygroundState>) => void;
  locale: Locale;
}) {
  const [active, setActive] = useState('fit');
  return <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)', width: '100%', maxWidth: 360 }}>
    <FloatingRail
      items={railItems}
      activeKey={active}
      onSelect={setActive}
      expanded={Boolean(state.expanded)}
      onExpandedChange={next => setState({ expanded: next })}
      drawerHeader={<strong style={{ fontSize: 12 }}>{locale === 'en' ? 'Plant Index' : '工艺索引'}</strong>}
      pod={Boolean(state.showPod) ? {
        key: `pod-${String(state.podTone)}`,
        eyebrow: state.podTone === 'danger' ? 'FAIL' : 'EQUIP',
        label: state.podTone === 'danger' ? '16' : 'R101',
        tone: state.podTone as FloatingRailPodTone,
      } : null}
    />
  </div>;
}

export const canvasPlaygrounds: Record<string, PlaygroundSpec> = {
  'canvas-stage': {
    defaults: { variant: 'framed', inspectorSide: 'right', showInspector: true, hideIdentity: false },
    controls: [
      {
        key: 'variant', kind: 'select', zh: '舞台外框', en: 'Variant',
        options: [{ value: 'framed', label: 'framed' }, { value: 'flush', label: 'flush' }],
      },
      {
        key: 'inspectorSide', kind: 'select', zh: '检视面板侧', en: 'Inspector side',
        options: [{ value: 'right', label: 'right' }, { value: 'left', label: 'left' }],
      },
      { key: 'showInspector', kind: 'boolean', zh: '显示检视面板', en: 'Show inspector' },
      { key: 'hideIdentity', kind: 'boolean', zh: '隐藏身份胶囊', en: 'Hide identity' },
    ],
    render: (state, setState, locale) => <div style={{ width: '100%', maxWidth: 540 }}>
      <CanvasStage
        style={{ height: 260 }}
        variant={state.variant as CanvasStageVariant}
        inspectorSide={state.inspectorSide as CanvasInspectorSide}
        hideIdentity={Boolean(state.hideIdentity)}
        identity={<><span>RadishFlow</span><Tag>Rev A06</Tag></>}
        rail={<FloatingRail items={railItems.slice(0, 3)} defaultActiveKey="fit" />}
        inspector={Boolean(state.showInspector) ? <FloatingPanel
          width="sm"
          eyebrow="EQUIP · R-101"
          title={locale === 'en' ? 'Reactor' : '反应釜'}
          onClose={() => setState({ showInspector: false })}>
          <PanelWell title={locale === 'en' ? 'Telemetry' : '遥测'}>
            <DescriptionList items={[{ label: locale === 'en' ? 'Temp' : '温度', value: '75.0 °C' }]} />
          </PanelWell>
        </FloatingPanel> : null}>
        <div style={{ display: 'grid', placeItems: 'center', height: '100%', fontSize: 12, color: 'var(--rd-text-tertiary)' }}>
          {locale === 'en' ? 'Interactive canvas viewport' : '交互式画布视口'}
        </div>
      </CanvasStage>
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['variant', String(state.variant), 'framed'],
        ['inspectorSide', String(state.inspectorSide), 'right'],
        ['hideIdentity', Boolean(state.hideIdentity), false],
      ]);
      return `<CanvasStage${attrs} identity={<span>RadishFlow</span>} rail={<FloatingRail items={items} />} />`;
    },
  },
  'floating-rail': {
    defaults: { expanded: false, showPod: true, podTone: 'accent' },
    controls: [
      { key: 'expanded', kind: 'boolean', zh: '展开为抽屉', en: 'Expanded drawer' },
      { key: 'showPod', kind: 'boolean', zh: '显示上下文 Pod', en: 'Show pod' },
      {
        key: 'podTone', kind: 'select', zh: 'Pod 语义色', en: 'Pod tone',
        options: ['default', 'accent', 'warning', 'danger'].map(v => ({ value: v, label: v })),
      },
    ],
    render: (state, setState, locale) => <FloatingRailPlaygroundStage state={state} setState={setState} locale={locale} />,
    formatCode: state => {
      const attrs = propsToJsx([['expanded', Boolean(state.expanded), false]]);
      const podAttr = Boolean(state.showPod)
        ? ` pod={{ key: 'R101', eyebrow: 'EQUIP', label: 'R101', tone: '${String(state.podTone)}' }}`
        : '';
      return `<FloatingRail${attrs}${podAttr} items={items} onSelect={handleSelect} />`;
    },
  },
  'floating-panel': {
    defaults: { surface: 'frosted', width: 'md', showFooter: true },
    controls: [
      {
        key: 'surface', kind: 'select', zh: '表面材质', en: 'Surface',
        options: [{ value: 'frosted', label: 'frosted' }, { value: 'solid', label: 'solid' }],
      },
      {
        key: 'width', kind: 'select', zh: '宽度规格', en: 'Width',
        options: ['sm', 'md', 'lg'].map(v => ({ value: v, label: v })),
      },
      { key: 'showFooter', kind: 'boolean', zh: '显示底栏动作', en: 'Show footer' },
    ],
    render: (state, _setState, locale) => <div style={{ padding: 14, borderRadius: 14, background: 'var(--rd-bg-canvas)', width: '100%', maxWidth: 440 }}>
      <FloatingPanel
        surface={state.surface as FloatingPanelSurface}
        width={state.width as FloatingPanelWidth}
        eyebrow="EQUIP · R-101"
        title={locale === 'en' ? 'Reactor R-101' : '反应釜 R-101'}
        headerExtra={<StatusBadge tone="success">{locale === 'en' ? 'Active' : '运行中'}</StatusBadge>}
        footer={Boolean(state.showFooter) ? <Button size="sm" variant="primary">{locale === 'en' ? 'Apply' : '应用配置'}</Button> : undefined}>
        <PanelWell title={locale === 'en' ? 'Operating Data' : '操作工况'} meta="Design">
          <DescriptionList items={[
            { label: locale === 'en' ? 'Temperature' : '温度', value: '75.0 °C' },
            { label: locale === 'en' ? 'Pressure' : '压力', value: '4.00 bar(g)' },
          ]} />
        </PanelWell>
      </FloatingPanel>
    </div>,
    formatCode: state => {
      const attrs = propsToJsx([
        ['surface', String(state.surface), 'frosted'],
        ['width', String(state.width), 'md'],
      ]);
      return `<FloatingPanel${attrs} eyebrow="EQUIP · R-101" title="反应釜 R-101">\n  <PanelWell title="操作工况">...</PanelWell>\n</FloatingPanel>`;
    },
  },
};
