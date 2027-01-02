import { useState } from 'react';
import {
  Button, CanvasStage, DescriptionList, FloatingPanel, FloatingRail, PanelWell, StatusBadge, Tag,
  ToggleGroup, type FloatingRailItem, type FloatingRailPod,
} from '@radishintelligence/radish-ui-react';
import { Activity, Box, Compass, FileText, Layers, Search, SlidersHorizontal } from 'lucide-react';
import type { PilotExample } from '../component-pilot-examples';

const stageRailItems: readonly FloatingRailItem[] = [
  { key: 'search', label: '检索节点', icon: <Search size={16} /> },
  { key: 'overview', label: '全图视角', icon: <Compass size={16} /> },
  { key: 'layers', label: '图层与管线', icon: <Layers size={16} />, badge: '4' },
  { key: 'docs', label: '工艺文档', icon: <FileText size={16} />, badge: '12' },
  { key: 'alerts', label: '异常工况', icon: <Activity size={16} />, dotTone: 'danger', dividerBefore: true },
];

const plantNodes = [
  { id: 'R-101', name: '反应釜 Reactor', temp: '75.0 °C', pressure: '4.00 bar(g)', flow: '11,666 kg/h', tone: 'accent' as const },
  { id: 'C-101', name: '精馏塔 Acid Column', temp: '129.5 °C', pressure: '0.20 bar(g)', flow: '16,761 kg/h', tone: 'warning' as const },
];

function CanvasStageWorkbenchExample() {
  const [activeTool, setActiveTool] = useState('overview');
  const [railExpanded, setRailExpanded] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('R-101');
  const selectedNode = plantNodes.find(item => item.id === selectedNodeId) ?? null;

  const pod: FloatingRailPod | null = selectedNode
    ? {
      key: selectedNode.id,
      eyebrow: 'EQUIP',
      label: selectedNode.id,
      tone: selectedNode.tone,
      onClick: () => setSelectedNodeId(prev => prev ? null : 'R-101'),
    }
    : null;

  return <CanvasStage
    style={{ height: 340 }}
    identity={<><span>RadishFlow</span><Tag>Rev A06</Tag></>}
    rail={<FloatingRail
      items={stageRailItems}
      activeKey={activeTool}
      expanded={railExpanded}
      onExpandedChange={setRailExpanded}
      onSelect={key => {
        setActiveTool(key);
        if (key === 'search' || key === 'layers') setRailExpanded(prev => !prev);
      }}
      drawerHeader={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: 13 }}>工作台导航</strong>
        <Button size="sm" variant="ghost" onClick={() => setRailExpanded(false)}>收起</Button>
      </div>}
      pod={pod}
    />}
    inspector={selectedNode ? <FloatingPanel
      width="sm"
      eyebrow={`EQUIP · ${selectedNode.id}`}
      title={selectedNode.name}
      headerExtra={<StatusBadge tone={selectedNode.tone === 'warning' ? 'warning' : 'success'}>运行中</StatusBadge>}
      onClose={() => setSelectedNodeId(null)}>
      <PanelWell title="实时遥测" meta="tabular">
        <DescriptionList items={[
          { label: '温度', value: selectedNode.temp },
          { label: '表压', value: selectedNode.pressure },
          { label: '流量', value: selectedNode.flow },
        ]} />
      </PanelWell>
    </FloatingPanel> : null}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, height: '100%', padding: '0 84px' }}>
      {plantNodes.map(node => <button
        key={node.id}
        type="button"
        onClick={() => setSelectedNodeId(node.id)}
        style={{
          padding: '14px 16px',
          borderRadius: 14,
          border: selectedNodeId === node.id ? '1.5px solid var(--rd-action-primary)' : '1px solid var(--rd-border-default)',
          background: 'var(--rd-bg-surface)',
          color: 'var(--rd-text-primary)',
          boxShadow: 'var(--rd-shadow-raised)',
          cursor: 'pointer',
          textAlign: 'left',
          minWidth: 132,
        }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{node.name}</div>
        <div style={{ fontSize: 11, fontFamily: 'var(--rd-font-mono)', color: 'var(--rd-text-tertiary)', marginTop: 4 }}>{node.id}</div>
      </button>)}
    </div>
  </CanvasStage>;
}

function CanvasStageLeftInspectorExample() {
  const [open, setOpen] = useState(true);
  const [mode, setMode] = useState('2d');
  return <CanvasStage
    style={{ height: 280 }}
    inspectorSide="left"
    identity={<span>左侧面板开启时自动隐退</span>}
    rail={<FloatingRail items={stageRailItems.slice(0, 3)} defaultActiveKey="layers" />}
    inspector={open ? <FloatingPanel
      width="sm"
      title="异常工况队列"
      eyebrow="FAIL · 16"
      onClose={() => setOpen(false)}>
      <PanelWell title="未缓解告警" meta="2">
        <span style={{ fontSize: 12, color: 'var(--rd-text-secondary)' }}>冷却水中断与再沸器超压保护。</span>
      </PanelWell>
    </FloatingPanel> : null}
    bottomBar={<ToggleGroup
      type="single"
      size="sm"
      label="画布视图切换"
      value={mode}
      onValueChange={val => { if (val) setMode(val); }}
      items={[
        { value: '2d', label: '2D 流程图' },
        { value: 'pid', label: 'P&ID' },
        { value: '3d', label: '3D 视口' },
      ]}
    />}>
    <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
      {!open && <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>重新打开左侧检视面板</Button>}
    </div>
  </CanvasStage>;
}

function CanvasStageFlushPipExample() {
  return <CanvasStage
    variant="flush"
    style={{ height: 260, border: '1px solid var(--rd-border-soft)', borderRadius: 12, overflow: 'hidden' }}
    identity={<><span>3D 孪生视图</span><StatusBadge tone="info">实时</StatusBadge></>}
    pip={<div style={{ padding: '10px 12px', width: 156, fontSize: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}><Box size={14} /><span>3D 画中画</span></div>
      <div style={{ fontSize: 11, color: 'var(--rd-text-secondary)', marginTop: 4 }}>R-101 · 3D 视口联动</div>
    </div>}>
    <div style={{ display: 'grid', placeItems: 'center', height: '100%', fontSize: 12, color: 'var(--rd-text-tertiary)' }}>
      铺满容器（variant="flush"）画布区域
    </div>
  </CanvasStage>;
}

function FloatingRailPodExample() {
  const [active, setActive] = useState('overview');
  const [podKey, setPodKey] = useState<string | null>('R101');
  const podMap: Record<string, FloatingRailPod> = {
    R101: { key: 'R101', eyebrow: 'EQUIP', label: 'R101', tone: 'accent' },
    FAIL16: { key: 'FAIL16', eyebrow: 'FAIL', label: '16', tone: 'danger' },
  };
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setPodKey('R101')}>挂载 R101</Button>
      <Button size="sm" variant="secondary" onClick={() => setPodKey('FAIL16')}>切换 FAIL 16</Button>
      <Button size="sm" variant="ghost" onClick={() => setPodKey(null)}>收起 Pod</Button>
    </div>
    <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)', display: 'flex', justifyContent: 'flex-start' }}>
      <FloatingRail
        items={stageRailItems}
        activeKey={active}
        onSelect={setActive}
        pod={podKey ? podMap[podKey] : null}
      />
    </div>
  </div>;
}

function FloatingRailMorphExample() {
  const [expanded, setExpanded] = useState(true);
  const [active, setActive] = useState('layers');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setExpanded(prev => !prev)}>
        {expanded ? '收起为 50px 图标轨' : '展开为 272px 磨砂抽屉'}
      </Button>
    </div>
    <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)' }}>
      <FloatingRail
        items={stageRailItems}
        activeKey={active}
        onSelect={setActive}
        expanded={expanded}
        onExpandedChange={setExpanded}
        drawerHeader={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>工艺目录（Esc 收起）</span>
          <SlidersHorizontal size={14} />
        </div>}
      />
    </div>
  </div>;
}

function FloatingRailTonesExample() {
  return <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
    <FloatingRail items={stageRailItems.slice(0, 3)} defaultActiveKey="search" pod={{ key: 'w', eyebrow: 'HOLD', label: 'H-04', tone: 'warning' }} />
    <FloatingRail items={stageRailItems.slice(0, 3)} defaultActiveKey="layers" pod={{ key: 'd', eyebrow: 'FAIL', label: '#1', tone: 'danger' }} />
  </div>;
}

function FloatingPanelWellExample() {
  const [open, setOpen] = useState(true);
  return <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)' }}>
    {open ? <FloatingPanel
      eyebrow="EQUIP · R-101"
      title="反应釜 Reactor"
      subtitle="单源工艺记录与联锁状态实时汇总。"
      headerExtra={<StatusBadge tone="warning">2 Holds</StatusBadge>}
      onClose={() => setOpen(false)}>
      <PanelWell title="操作工况" meta="Design">
        <DescriptionList items={[
          { label: '操作温度', value: '75.0 °C' },
          { label: '操作压力', value: '4.00 bar(g)' },
          { label: '入口流量', value: '11,666 kg/h' },
        ]} />
      </PanelWell>
      <PanelWell title="待确认项" meta="2">
        <span style={{ fontSize: 12, color: 'var(--rd-text-secondary)' }}>安全阀排放背压与材质等级待复核。</span>
      </PanelWell>
    </FloatingPanel> : <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>重新打开检视面板</Button>}
  </div>;
}

function FloatingPanelSolidFooterExample() {
  return <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)' }}>
    <FloatingPanel
      surface="solid"
      title="流股参数校验"
      eyebrow="STR · 101"
      footer={<><Button size="sm" variant="secondary">重置</Button><Button size="sm" variant="primary">应用参数</Button></>}>
      <PanelWell title="组分分布" meta="100%">
        <DescriptionList items={[
          { label: '乙酸乙酯', value: '68.4%' },
          { label: '乙醇', value: '21.1%' },
          { label: '水', value: '10.5%' },
        ]} />
      </PanelWell>
    </FloatingPanel>
  </div>;
}

function FloatingPanelWidthsExample() {
  return <div style={{ padding: 16, borderRadius: 14, background: 'var(--rd-bg-canvas)', display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-start' }}>
    <FloatingPanel width="sm" title="紧凑浮卡 (sm)" eyebrow="280px">
      <PanelWell><span style={{ fontSize: 12 }}>适合快速摘要与引导提示。</span></PanelWell>
    </FloatingPanel>
    <FloatingPanel width="md" title="标准检视器 (md)" eyebrow="340px">
      <PanelWell><span style={{ fontSize: 12 }}>适合设备属性、联锁与多组凹槽明细。</span></PanelWell>
    </FloatingPanel>
  </div>;
}

export const canvasExamples: Record<string, readonly PilotExample[]> = {
  'canvas-stage': [
    {
      id: 'workbench',
      title: '全幅嵌框舞台与联动避让',
      titleEn: 'Framed stage with linked chrome',
      description: '点击画布节点弹出磨砂检视面板并分离上下文 Pod；展开左轨时左上角身份胶囊自动上飘淡出。',
      descriptionEn: 'Selecting canvas nodes detaches a contextual pod and opens the frosted inspector; expanding the rail automatically hides the top-left identity pill.',
      code: `<CanvasStage
  identity={<><span>RadishFlow</span><Tag>Rev A06</Tag></>}
  rail={<FloatingRail items={items} pod={pod} />}
  inspector={<FloatingPanel title="反应釜 Reactor" onClose={clear}>...</FloatingPanel>}
>
  <FlowCanvas />
</CanvasStage>`,
      preview: <CanvasStageWorkbenchExample />,
    },
    {
      id: 'left-inspector',
      title: '左停靠面板自动避让与底栏视图切换',
      titleEn: 'Left inspector auto-hide and bottom bar',
      description: 'inspectorSide="left" 打开时自动避让左上角身份胶囊，并可通过 bottomBar 承载视图切换条。',
      descriptionEn: 'Automatically hides the identity pill when a left inspector is mounted while hosting a centered bottom view switcher.',
      code: `<CanvasStage
  inspectorSide="left"
  identity={<span>工作台标识</span>}
  inspector={<FloatingPanel title="异常工况队列" onClose={close}>...</FloatingPanel>}
  bottomBar={<ToggleGroup type="single" label="画布视图切换" items={views} />}
/>`,
      preview: <CanvasStageLeftInspectorExample />,
    },
    {
      id: 'flush-pip',
      title: '无边框铺满模式与画中画浮窗',
      titleEn: 'Flush viewport and PiP slot',
      description: 'variant="flush" 取消外框留白以适配全屏 3D/地图容器，pip 槽用于角落联动小窗。',
      descriptionEn: 'Uses variant="flush" for edge-to-edge 3D or map viewports alongside a corner picture-in-picture slot.',
      code: `<CanvasStage variant="flush" pip={<Mini3DPreview />}>
  <Viewport3D />
</CanvasStage>`,
      preview: <CanvasStageFlushPipExample />,
    },
  ],
  'floating-rail': [
    {
      id: 'pod',
      title: '纵向滑块与物理分离 Pod',
      titleEn: 'Vertical spring thumb and detaching pod',
      description: '选中项由单一瓷白滑块弹性滑移，下方上下文 Pod 支持 split 分离与 rebind 切换微动效。',
      descriptionEn: 'Active state glides via a single vertical spring pill while the detached pod animates split and rebind transitions.',
      code: `<FloatingRail
  items={items}
  activeKey={active}
  onSelect={setActive}
  pod={{ key: 'R101', eyebrow: 'EQUIP', label: 'R101', tone: 'accent' }}
/>`,
      preview: <FloatingRailPodExample />,
    },
    {
      id: 'morph',
      title: '原位展开磨砂抽屉与共享悬浮背板',
      titleEn: 'In-place morphing drawer with hover plate',
      description: 'expanded 为 true 时从 50px 轨平滑展开为 272px 磨砂抽屉，列表共享悬浮背板并支持 Esc 收起。',
      descriptionEn: 'Morphs smoothly from a 50px icon rail to a 272px frosted drawer with a shared hover plate and Escape dismiss.',
      code: `<FloatingRail
  items={items}
  expanded={expanded}
  onExpandedChange={setExpanded}
  drawerHeader={<span>工艺目录</span>}
/>`,
      preview: <FloatingRailMorphExample />,
    },
    {
      id: 'tones',
      title: '状态点与语义上下文 Pod',
      titleEn: 'Status dots and semantic pod tones',
      description: '工具项支持右上微型状态点，Pod 支持 default / accent / warning / danger 四档语义细环。',
      descriptionEn: 'Supports compact status dots on rail icons and semantic tone rings on contextual pods.',
      code: `<FloatingRail
  items={items}
  pod={{ key: 'fail-1', eyebrow: 'FAIL', label: '#1', tone: 'danger' }}
/>`,
      preview: <FloatingRailTonesExample />,
    },
  ],
  'floating-panel': [
    {
      id: 'well',
      title: '磨砂检视面板与 PanelWell 凹陷井槽',
      titleEn: 'Frosted inspector with recessed PanelWell',
      description: '磨砂浮层搭配 PanelWell 凹陷井槽，不靠满屏 1px 线框即可建立清晰的分组层级。',
      descriptionEn: 'Pairs a frosted floating surface with recessed PanelWell containers for clear visual hierarchy without border noise.',
      code: `<FloatingPanel eyebrow="EQUIP · R-101" title="反应釜 Reactor" onClose={close}>
  <PanelWell title="操作工况" meta="Design">
    <DescriptionList items={metrics} />
  </PanelWell>
</FloatingPanel>`,
      preview: <FloatingPanelWellExample />,
    },
    {
      id: 'solid',
      title: '实心表面与固定底栏单主操作',
      titleEn: 'Solid surface and fixed footer',
      description: 'surface="solid" 适合低透或高密数据场景，footer 保持单主操作约束。',
      descriptionEn: 'Switches to a crisp solid surface with a fixed footer preserving the single primary action rule.',
      code: `<FloatingPanel
  surface="solid"
  title="流股参数校验"
  footer={<><Button variant="secondary">重置</Button><Button variant="primary">应用参数</Button></>}
>
  <PanelWell title="组分分布">...</PanelWell>
</FloatingPanel>`,
      preview: <FloatingPanelSolidFooterExample />,
    },
    {
      id: 'widths',
      title: '预设宽度规格（sm / md / lg）',
      titleEn: 'Preset panel widths (sm / md / lg)',
      description: '内置 280px / 340px / 400px 三档容器宽度并在窄屏自动收束至 100%。',
      descriptionEn: 'Provides 280px, 340px, and 400px width presets that clamp gracefully on narrow screens.',
      code: `<FloatingPanel width="sm" title="紧凑浮卡">...</FloatingPanel>
<FloatingPanel width="md" title="标准检视器">...</FloatingPanel>`,
      preview: <FloatingPanelWidthsExample />,
    },
  ],
};
