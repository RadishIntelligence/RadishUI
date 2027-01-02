import { useState } from 'react';
import {
  Button, Card, CardBody, CardFooter, CardHeader, CodeBlock, ConfigProvider, DescriptionList, Input,
  Pagination, Popconfirm, Resizable, ScrollArea, Section, Separator, StatusBadge, Tag, Theme, ToggleGroup,
  enUS, zhCN,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

function SeparatorHorizontal() {
  return <div className="doc-example-stack">
    <span>基础信息</span>
    <Separator />
    <span className="doc-example-note">次要元数据区域</span>
  </div>;
}

function SeparatorVertical() {
  return <div className="doc-example-row">
    <Button size="sm" variant="ghost">新建</Button>
    <Separator orientation="vertical" />
    <Button size="sm" variant="ghost">导出</Button>
    <Separator orientation="vertical" />
    <Button size="sm" variant="ghost">归档</Button>
  </div>;
}

function SeparatorSemantic() {
  return <div className="doc-example-stack">
    <div className="doc-example-row"><strong>已启用模块</strong><StatusBadge tone="success">3 项</StatusBadge></div>
    <Separator decorative={false} aria-label="已启用与待配置分界" />
    <div className="doc-example-row"><strong>待配置模块</strong><StatusBadge tone="neutral">1 项</StatusBadge></div>
  </div>;
}

function ThemeIsolated() {
  return <div className="doc-example-row">
    <Theme theme="light" asChild>
      <Card tone="app" padding="sm">
        <div className="doc-example-row">
          <StatusBadge tone="accent">浅色隔离区</StatusBadge>
          <Button size="sm">确认</Button>
        </div>
      </Card>
    </Theme>
    <Theme theme="dark" asChild>
      <Card tone="app" padding="sm">
        <div className="doc-example-row">
          <StatusBadge tone="accent">深色隔离区</StatusBadge>
          <Button size="sm">确认</Button>
        </div>
      </Card>
    </Theme>
  </div>;
}

function ThemePresets() {
  const [accent, setAccent] = useState<'jade' | 'slate' | 'cobalt' | 'amber'>('cobalt');
  const [radius, setRadius] = useState<'none' | 'sm' | 'md' | 'lg' | 'full'>('lg');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <ToggleGroup label="局部主题色" size="sm" value={accent} onValueChange={value => setAccent(value as typeof accent)}
        items={[{ value: 'jade', label: '青玉' }, { value: 'slate', label: '深墨' }, { value: 'cobalt', label: '钴蓝' }, { value: 'amber', label: '琥珀' }]} />
      <ToggleGroup label="局部圆角" size="sm" shape="rounded" value={radius} onValueChange={value => setRadius(value as typeof radius)}
        items={[{ value: 'none', label: '0' }, { value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }, { value: 'lg', label: 'lg' }, { value: 'full', label: 'pill' }]} />
    </div>
    <Theme accent={accent} radius={radius} asChild>
      <Card padding="sm">
        <div className="doc-example-row">
          <Button>主操作</Button>
          <Button variant="soft">柔底按钮</Button>
          <StatusBadge tone="accent">{accent} / {radius}</StatusBadge>
        </div>
      </Card>
    </Theme>
  </div>;
}

function ThemeDensity() {
  return <div className="doc-example-row">
    <Theme density="compact" asChild>
      <Card tone="muted" padding="sm">
        <div className="doc-example-row">
          <Input defaultValue="紧凑密度" aria-label="紧凑密度示例" />
          <Button variant="secondary">提交</Button>
        </div>
      </Card>
    </Theme>
    <Theme density="spacious" asChild>
      <Card tone="muted" padding="sm">
        <div className="doc-example-row">
          <Input defaultValue="宽松密度" aria-label="宽松密度示例" />
          <Button variant="secondary">提交</Button>
        </div>
      </Card>
    </Theme>
  </div>;
}

function CardSlots() {
  return <Card padding="none">
    <CardHeader title="受限包发布检查" description="核对产物清单、语义版本与变更记录。" action={<StatusBadge tone="accent">v26.12.1</StatusBadge>} />
    <CardBody>
      <DescriptionList items={[
        { label: 'React 包', value: '@radishintelligence/radish-ui-react' },
        { label: 'Tokens 包', value: '@radishintelligence/radish-ui-tokens' },
      ]} />
    </CardBody>
    <CardFooter>
      <Button size="sm" variant="secondary">查看清单</Button>
      <Button size="sm">继续验收</Button>
    </CardFooter>
  </Card>;
}

function ConfigProviderLocale() {
  const [lang, setLang] = useState<'zh' | 'en'>('en');
  const [page, setPage] = useState(2);
  return <div className="doc-example-stack">
    <ToggleGroup label="语言包切换" size="sm" value={lang} onValueChange={value => setLang(value as 'zh' | 'en')}
      items={[{ value: 'zh', label: '中文 (zhCN)' }, { value: 'en', label: 'English (enUS)' }]} />
    <ConfigProvider locale={lang === 'en' ? enUS : zhCN}>
      <Card padding="none">
        <Pagination page={page} pageCount={5} pageSize={10} totalItems={48} onPageChange={setPage} onPageSizeChange={() => {}} />
      </Card>
    </ConfigProvider>
  </div>;
}

function ConfigProviderTheme() {
  return <ConfigProvider locale={enUS} accent="cobalt" radius="lg">
    <Card padding="sm">
      <div className="doc-example-row">
        <Popconfirm title="Publish preview?" trigger={<Button size="sm">Scoped Action</Button>} />
        <StatusBadge tone="accent">enUS · cobalt · lg</StatusBadge>
      </div>
    </Card>
  </ConfigProvider>;
}

function ConfigProviderNested() {
  return <ConfigProvider locale={zhCN}>
    <div className="doc-example-row">
      <Popconfirm title="外层中文确认？" trigger={<Button size="sm" variant="secondary">外层 zhCN</Button>} />
      <ConfigProvider locale={enUS}>
        <Popconfirm title="Inner English confirm?" trigger={<Button size="sm" variant="secondary">内层 enUS</Button>} />
      </ConfigProvider>
    </div>
  </ConfigProvider>;
}

function ScrollAreaVertical() {
  return <ScrollArea maxHeight={148} className="doc-scroll-demo">
    <Card padding="sm">
      <div className="doc-example-stack">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="doc-example-row">
            <strong>条目 #{index + 1}</strong>
            <span className="doc-example-note">语义 token 与组件契约校验通过</span>
          </div>
        ))}
      </div>
    </Card>
  </ScrollArea>;
}

function ScrollAreaFade() {
  return <ScrollArea maxHeight={148} fade className="doc-scroll-demo">
    <Card padding="sm">
      <div className="doc-example-stack">
        {Array.from({ length: 10 }, (_, index) => (
          <div key={index} className="doc-example-row">
            <strong>步骤 #{index + 1}</strong>
            <span className="doc-example-note">边缘随滚动位置自动渐隐，触底自动消隐</span>
          </div>
        ))}
      </div>
    </Card>
  </ScrollArea>;
}

function ScrollAreaHorizontal() {
  return <ScrollArea orientation="horizontal" type="always" maxWidth={360}>
    <div style={{ display: 'flex', gap: 8, paddingBottom: 10, width: 'max-content' }}>
      {['Button', 'Input', 'Select', 'Combobox', 'Slider', 'Progress', 'Popconfirm', 'ScrollArea'].map(name => (
        <Tag key={name}>{name}</Tag>
      ))}
    </div>
  </ScrollArea>;
}

function ScrollAreaBoth() {
  return <ScrollArea orientation="both" maxHeight={120} maxWidth={320}>
    <div style={{ width: 520, padding: 12, border: '1px solid var(--rd-border-soft)', borderRadius: 10 }}>
      {Array.from({ length: 6 }, (_, index) => (
        <p key={index} className="doc-example-note">第 {index + 1} 行：超宽内容区域同时启用垂直与水平自定义滚动条，悬停时平滑显隐。</p>
      ))}
    </div>
  </ScrollArea>;
}

const sampleTsxSnippet = `import { Button, Theme } from '@radishintelligence/radish-ui-react';

export function PublishAction() {
  return (
    <Theme accent="jade" density="standard">
      <Button variant="primary">发布候选版本</Button>
    </Theme>
  );
}`;

const sampleDiffSnippet = `--- a/packages/react/src/Button.tsx
+++ b/packages/react/src/Button.tsx
 export function Button({ variant = 'primary', loading = false }: ButtonProps) {
-  const activeScale = 0.975;
+  const activeScale = 0.985;
+  const iconScale = 0.96;
   return <button aria-busy={loading || undefined} />;
 }`;

const sampleLongConfig = `{
  "name": "@radishintelligence/radish-ui-react",
  "version": "26.12.3",
  "sideEffects": ["**/*.css"],
  "exports": {
    ".": "./dist/index.js",
    "./styles.css": "./dist/styles.css",
    "./llms.txt": "./dist/llms.txt"
  },
  "engines": {
    "node": ">=24.0.0"
  }
}`;

function CodeBlockBasicExample() {
  return <CodeBlock
    title="src/PublishAction.tsx"
    language="tsx"
    showLineNumbers
    highlightLines={[5, 6]}
    code={sampleTsxSnippet}
  />;
}

function CodeBlockDiffExample() {
  return <CodeBlock
    title="packages/react/src/Button.tsx"
    language="diff"
    diff
    showLineNumbers
    code={sampleDiffSnippet}
  />;
}

function CodeBlockCollapsibleExample() {
  return <CodeBlock
    title="packages/react/package.json"
    language="json"
    showLineNumbers
    maxLines={5}
    code={sampleLongConfig}
  />;
}

function ResizableHorizontalExample() {
  const [size, setSize] = useState(42);
  return <div className="doc-example-stack">
    <Resizable
      size={size}
      defaultSize={42}
      minSize={25}
      maxSize={75}
      onSizeChange={setSize}
      handleLabel="调整对话与预览分栏比例"
      style={{ height: 180 }}
      primary={<div style={{ padding: 12 }}>
        <strong>左栏 · 导航与对话</strong>
        <p className="doc-example-note">当前占比 {Math.round(size)}%，拖动或聚焦手柄按方向键调节。</p>
      </div>}
      secondary={<div style={{ padding: 12 }}>
        <strong>右栏 · 实时画布</strong>
        <p className="doc-example-note">双击手柄或按 Enter 快速恢复 42% 初始比例。</p>
      </div>}
    />
  </div>;
}

function ResizableVerticalExample() {
  return <Resizable
    orientation="vertical"
    defaultSize={45}
    minSize={25}
    maxSize={75}
    handleLabel="调整上下分栏比例"
    style={{ height: 220 }}
    primary={<div style={{ padding: 12 }}><strong>上栏 · 编辑器</strong></div>}
    secondary={<div style={{ padding: 12 }}><strong>下栏 · 终端与检验输出</strong></div>}
  />;
}

function ResizableControlledExample() {
  const [ratio, setRatio] = useState(50);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setRatio(30)}>30 / 70</Button>
      <Button size="sm" variant="secondary" onClick={() => setRatio(50)}>50 / 50</Button>
      <Button size="sm" variant="secondary" onClick={() => setRatio(70)}>70 / 30</Button>
      <span className="doc-example-note">当前：{Math.round(ratio)}%</span>
    </div>
    <Resizable
      size={ratio}
      onSizeChange={setRatio}
      style={{ height: 140 }}
      primary={<div style={{ padding: 12 }}><strong>主面板</strong></div>}
      secondary={<div style={{ padding: 12 }}><strong>辅助面板</strong></div>}
    />
  </div>;
}

function CardBasic() {
  return <Card>
    <h3>发布检查清单</h3>
    <p className="doc-example-note">默认表面与 16px 内边距。</p>
  </Card>;
}

function CardTones() {
  return <div className="doc-example-stack">
    <Card tone="muted" padding="sm"><p>muted · sm</p></Card>
    <Card tone="app" padding="sm"><p>app · sm</p></Card>
    <Card padding="none"><div style={{ padding: 16 }}>none · 由内容自管内边距</div></Card>
  </div>;
}

function CardLink() {
  return <Card asChild interactive padding="sm">
    <a href="#/catalog">打开组件目录 →</a>
  </Card>;
}

function CardActions() {
  return <Card tone="surface" padding="md">
    <div className="doc-example-stack">
      <div>
        <strong>发布检查清单</strong>
        <p className="doc-example-note">卡片内容与操作由调用方组合；卡片本身不加 role 或点击。</p>
      </div>
      <div className="doc-example-row">
        <Button size="sm" variant="secondary">查看详情</Button>
        <Button size="sm">发布</Button>
      </div>
    </div>
  </Card>;
}

function SectionBasic() {
  return <Section title="资源信息">
    <p>区块用于页面分区，标题由组件生成并关联 aria-labelledby。</p>
  </Section>;
}

function SectionMeta() {
  return <Section eyebrow="发布流程" title="检查清单" description="发布前逐项确认。">
    <p>说明只在该文档区块使用。</p>
  </Section>;
}

function SectionSmall() {
  return <Section title="紧凑区块" size="sm">
    <p>sm 用于密集参考区，20px 内边距、16px 标题。</p>
  </Section>;
}

function DescriptionListBasic() {
  return <DescriptionList items={[
    { label: '类型', value: '文档' },
    { label: '创建者', value: '林杏' },
    { label: '最近更新', value: '2026-11-23' },
    { label: '版本', value: 'v12' },
  ]} />;
}

function DescriptionListValues() {
  return <DescriptionList items={[
    { label: '状态', value: <StatusBadge tone="success">已发布</StatusBadge> },
    { label: '标签', value: <div className="doc-example-row"><Tag>排版</Tag><Tag>交互</Tag></div> },
    { label: '创建者', value: '林杏' },
  ]} />;
}

function DescriptionListLayout() {
  return <div style={{ maxWidth: 260 }}>
    <DescriptionList items={[
      { label: '资源路径', value: '/docs/guides/component-site/description-list' },
      { label: '版本', value: '26.11.1+build.20261123' },
      { label: '说明', value: '值在窄栏中右对齐并按需换行，数字使用等宽数字。' },
    ]} />
  </div>;
}

export const primitivesExamples: Record<string, readonly PilotExample[]> = {
  card: [
    {
      id: 'basic',
      title: '基础表面',
      titleEn: 'Basic surface',
      description: '默认 surface 与 16px 内边距，用于内容分组。',
      descriptionEn: 'The default surface with 16px padding, used to group content.',
      code: `<Card>
  <h3>发布检查清单</h3>
  <p>默认表面与 16px 内边距。</p>
</Card>`,
      preview: <CardBasic />,
    },
    {
      id: 'tones',
      title: '表面与内边距',
      titleEn: 'Surface and padding',
      description: 'muted 用于弱化内嵌，app 用于预览画布；padding="none" 由内容自管。',
      descriptionEn: 'muted de-emphasizes embedded content, app is for preview canvases, and padding="none" leaves padding to the content.',
      code: `<div>
  <Card tone="muted" padding="sm"><p>muted · sm</p></Card>
  <Card tone="app" padding="sm"><p>app · sm</p></Card>
  <Card padding="none"><div style={{ padding: 16 }}>none · 由内容自管内边距</div></Card>
</div>`,
      preview: <CardTones />,
    },
    {
      id: 'link',
      title: '可交互链接卡片',
      titleEn: 'Interactive link card',
      description: 'asChild 保留链接语义，interactive 补充统一的悬停描边、轻抬升与焦点环。',
      descriptionEn: 'asChild preserves link semantics, while interactive adds shared hover border, subtle elevation, and focus-visible ring.',
      code: `<Card asChild interactive padding="sm">
  <a href="#/catalog">打开组件目录 →</a>
</Card>`,
      preview: <CardLink />,
    },
    {
      id: 'actions',
      title: '带操作的卡片',
      titleEn: 'Card with actions',
      description: '内容与操作由调用方组合；卡片本身不声明 role 或点击行为。',
      descriptionEn: 'The caller composes content and actions; the card itself declares no role or click behavior.',
      code: `<Card tone="surface" padding="md">
  <div>
    <div>
      <strong>发布检查清单</strong>
      <p>卡片内容与操作由调用方组合；卡片本身不加 role 或点击。</p>
    </div>
    <div>
      <Button size="sm" variant="secondary">查看详情</Button>
      <Button size="sm">发布</Button>
    </div>
  </div>
</Card>`,
      preview: <CardActions />,
    },
    {
      id: 'slots',
      title: '复合结构插槽',
      titleEn: 'Compound layout slots',
      description: '配合 padding="none" 组合 CardHeader / CardBody / CardFooter，与现有平铺 Card 完全兼容。',
      descriptionEn: 'Pair padding="none" with CardHeader, CardBody, and CardFooter while keeping flat Card usage compatible.',
      code: `<Card padding="none">
  <CardHeader title="受限包发布检查" description="核对产物清单、语义版本与变更记录。" action={<StatusBadge tone="accent">v26.12.1</StatusBadge>} />
  <CardBody>...</CardBody>
  <CardFooter>
    <Button size="sm" variant="secondary">查看清单</Button>
    <Button size="sm">继续验收</Button>
  </CardFooter>
</Card>`,
      preview: <CardSlots />,
    },
  ],
  section: [
    {
      id: 'basic',
      title: '基础区块',
      titleEn: 'Basic section',
      description: '标题由组件生成并关联 aria-labelledby。',
      descriptionEn: 'The component renders the title and associates it through aria-labelledby.',
      code: `<Section title="资源信息">
  <p>区块用于页面分区，标题由组件生成并关联 aria-labelledby。</p>
</Section>`,
      preview: <SectionBasic />,
    },
    {
      id: 'meta',
      title: 'eyebrow 与说明',
      titleEn: 'eyebrow and description',
      description: 'eyebrow 提供流程标签；description 仅用于文档区块。',
      descriptionEn: 'eyebrow provides a process label; description is only for documentation sections.',
      code: `<Section eyebrow="发布流程" title="检查清单" description="发布前逐项确认。">
  <p>说明只在该文档区块使用。</p>
</Section>`,
      preview: <SectionMeta />,
    },
    {
      id: 'small',
      title: '紧凑区块',
      titleEn: 'Compact section',
      description: 'size="sm" 降低标题与内边距，用于密集参考区。',
      descriptionEn: 'size="sm" reduces the title size and padding for dense reference areas.',
      code: `<Section title="紧凑区块" size="sm">
  <p>sm 用于密集参考区，20px 内边距、16px 标题。</p>
</Section>`,
      preview: <SectionSmall />,
    },
  ],
  'description-list': [
    {
      id: 'basic',
      title: '基础元数据',
      titleEn: 'Basic metadata',
      description: '标签与值成对渲染为原生 dl；用于资源详情等窄栏次要信息。',
      descriptionEn: 'Labels and values render in pairs as a native dl; used for secondary information in narrow columns, such as resource details.',
      code: `const items = [
  { label: '类型', value: '文档' },
  { label: '创建者', value: '林杏' },
  { label: '最近更新', value: '2026-11-23' },
  { label: '版本', value: 'v12' },
];

<DescriptionList items={items} />`,
      preview: <DescriptionListBasic />,
    },
    {
      id: 'values',
      title: '状态与标签值',
      titleEn: 'Status and tag values',
      description: 'value 可放组件；状态与标签由调用方组合，列表只保持标签 / 值对齐。',
      descriptionEn: 'value can hold a component; the caller composes status and tags, and the list only keeps label / value alignment.',
      code: `<DescriptionList items={[
  { label: '状态', value: <StatusBadge tone="success">已发布</StatusBadge> },
  { label: '标签', value: <div><Tag>排版</Tag><Tag>交互</Tag></div> },
  { label: '创建者', value: '林杏' },
]} />`,
      preview: <DescriptionListValues />,
    },
    {
      id: 'layout',
      title: '长值与窄栏',
      titleEn: 'Long values and narrow columns',
      description: '窄栏中值右对齐并按需换行，数字使用等宽数字；宽度由页面容器决定。',
      descriptionEn: 'In a narrow column, values are right-aligned and wrap as needed, numbers use tabular figures, and the page container decides the width.',
      code: `<div style={{ maxWidth: 260 }}>
  <DescriptionList items={[
    { label: '资源路径', value: '/docs/guides/component-site/description-list' },
    { label: '版本', value: '26.11.1+build.20261123' },
    { label: '说明', value: '值在窄栏中右对齐并按需换行，数字使用等宽数字。' },
  ]} />
</div>`,
      preview: <DescriptionListLayout />,
    },
  ],
  separator: [
    {
      id: 'horizontal',
      title: '水平分隔',
      titleEn: 'Horizontal divider',
      description: '默认水平 1px 细线，使用 --rd-border-soft 与表面层次保持克制。',
      descriptionEn: 'Defaults to a horizontal 1px hairline using --rd-border-soft to stay quiet against surfaces.',
      code: `<div>
  <span>基础信息</span>
  <Separator />
  <span>次要元数据区域</span>
</div>`,
      preview: <SeparatorHorizontal />,
    },
    {
      id: 'vertical',
      title: '垂直工具条分隔',
      titleEn: 'Vertical toolbar divider',
      description: '在 flex 行内设置 orientation="vertical" 自动随容器拉伸高度。',
      descriptionEn: 'Set orientation="vertical" inside a flex row to stretch automatically to the row height.',
      code: `<div className="toolbar">
  <Button size="sm" variant="ghost">新建</Button>
  <Separator orientation="vertical" />
  <Button size="sm" variant="ghost">导出</Button>
  <Separator orientation="vertical" />
  <Button size="sm" variant="ghost">归档</Button>
</div>`,
      preview: <SeparatorVertical />,
    },
    {
      id: 'semantic',
      title: '语义分隔角色',
      titleEn: 'Semantic separator role',
      description: '设置 decorative={false} 时暴露 role="separator" 与方向给辅助技术。',
      descriptionEn: 'Set decorative={false} to expose role="separator" and orientation to assistive technology.',
      code: `<Separator decorative={false} aria-label="已启用与待配置分界" />`,
      preview: <SeparatorSemantic />,
    },
  ],
  theme: [
    {
      id: 'isolated',
      title: '局部亮暗隔离',
      titleEn: 'Scoped light and dark',
      description: '在同一页面内声明式嵌套明暗子树，配合 asChild 避免多余包装节点。',
      descriptionEn: 'Declaratively nest light and dark subtrees on the same page, using asChild to avoid extra wrapper nodes.',
      code: `<Theme theme="light" asChild>
  <Card tone="app" padding="sm"><Button size="sm">浅色隔离区</Button></Card>
</Theme>
<Theme theme="dark" asChild>
  <Card tone="app" padding="sm"><Button size="sm">深色隔离区</Button></Card>
</Theme>`,
      preview: <ThemeIsolated />,
    },
    {
      id: 'presets',
      title: '主题色与圆角预设',
      titleEn: 'Accent and radius presets',
      description: '通过 accent 与 radius 动态覆盖局部主题色与全局圆角档位。',
      descriptionEn: 'Override local accent color and radius presets dynamically via accent and radius.',
      code: `<Theme accent="cobalt" radius="lg" asChild>
  <Card padding="sm">
    <Button>主操作</Button>
    <Button variant="soft">柔底按钮</Button>
    <StatusBadge tone="accent">cobalt / lg</StatusBadge>
  </Card>
</Theme>`,
      preview: <ThemePresets />,
    },
    {
      id: 'density',
      title: '局部密度切换',
      titleEn: 'Scoped density',
      description: 'density 控制子树内控件与表格高度，未传属性继续继承外层主题。',
      descriptionEn: 'density adjusts control and table heights within the subtree while omitted props inherit from outer scopes.',
      code: `<Theme density="compact" asChild>
  <Card tone="muted" padding="sm">
    <Input defaultValue="紧凑密度" aria-label="紧凑密度示例" />
    <Button variant="secondary">提交</Button>
  </Card>
</Theme>`,
      preview: <ThemeDensity />,
    },
  ],
  'config-provider': [
    {
      id: 'locale',
      title: '一键切换内置语言包',
      titleEn: 'Switch built-in locales',
      description: '通过 locale={zhCN | enUS} 统一下发 Pagination、Popconfirm、Spin 等组件的默认文案。',
      descriptionEn: 'Pass locale={zhCN | enUS} to switch default copy across Pagination, Popconfirm, Spin, and more.',
      code: `<ConfigProvider locale={enUS}>
  <Pagination page={2} pageCount={5} pageSize={10} totalItems={48} onPageChange={setPage} onPageSizeChange={setSize} />
</ConfigProvider>`,
      preview: <ConfigProviderLocale />,
    },
    {
      id: 'theme',
      title: '联动主题预设',
      titleEn: 'Scoped theme presets',
      description: '同时传入 accent / radius / theme / density 时自动创建作用域 Theme。',
      descriptionEn: 'Passing accent, radius, theme, or density automatically wraps children in a scoped Theme.',
      code: `<ConfigProvider locale={enUS} accent="cobalt" radius="lg">
  <Popconfirm title="Publish preview?" trigger={<Button size="sm">Scoped Action</Button>} />
</ConfigProvider>`,
      preview: <ConfigProviderTheme />,
    },
    {
      id: 'nested',
      title: '局部嵌套覆盖',
      titleEn: 'Nested overrides',
      description: '内层 ConfigProvider 仅覆盖传入字段，其余继续继承外层配置。',
      descriptionEn: 'Nested ConfigProvider overrides only the props passed while inheriting the rest from outer scopes.',
      code: `<ConfigProvider locale={zhCN}>
  <Popconfirm title="外层中文确认？" trigger={<Button size="sm">外层 zhCN</Button>} />
  <ConfigProvider locale={enUS}>
    <Popconfirm title="Inner English confirm?" trigger={<Button size="sm">内层 enUS</Button>} />
  </ConfigProvider>
</ConfigProvider>`,
      preview: <ConfigProviderNested />,
    },
  ],
  'scroll-area': [
    {
      id: 'vertical',
      title: '垂直自定义滚动',
      titleEn: 'Vertical custom scrolling',
      description: '通过 maxHeight 限定高度，悬停或滚动时呈现克制细滑块。',
      descriptionEn: 'Bound height with maxHeight to reveal a restrained thin scrollbar on hover or scroll.',
      code: `<ScrollArea maxHeight={148}>
  <Card padding="sm">...</Card>
</ScrollArea>`,
      preview: <ScrollAreaVertical />,
    },
    {
      id: 'fade',
      title: '边缘渐隐遮罩',
      titleEn: 'Edge fade masks',
      description: '开启 fade 后在可继续滚动的方向呈现柔和遮罩，到顶或到底自动消失，适合日志、目录与推理步骤区。',
      descriptionEn: 'Enabling fade applies soft edge masks along scrollable directions and clears automatically at boundaries.',
      code: `<ScrollArea maxHeight={148} fade>
  <Card padding="sm">...</Card>
</ScrollArea>`,
      preview: <ScrollAreaFade />,
    },
    {
      id: 'horizontal',
      title: '水平常驻滚动',
      titleEn: 'Horizontal always-visible scrolling',
      description: 'orientation="horizontal" 搭配 type="always" 适合横向标签条或指标带。',
      descriptionEn: 'orientation="horizontal" with type="always" fits wide tag strips or horizontal trays.',
      code: `<ScrollArea orientation="horizontal" type="always" maxWidth={360}>
  <div style={{ display: 'flex', gap: 8, width: 'max-content' }}>...</div>
</ScrollArea>`,
      preview: <ScrollAreaHorizontal />,
    },
    {
      id: 'both',
      title: '双向滚动区域',
      titleEn: 'Bidirectional scrolling',
      description: 'orientation="both" 同时启用垂直与水平滚动条。',
      descriptionEn: 'orientation="both" enables vertical and horizontal scrollbars simultaneously.',
      code: `<ScrollArea orientation="both" maxHeight={120} maxWidth={320}>
  <div style={{ width: 520 }}>...</div>
</ScrollArea>`,
      preview: <ScrollAreaBoth />,
    },
  ],
  'code-block': [
    {
      id: 'basic',
      title: '文件头、行号与重点高亮',
      titleEn: 'Header, line numbers, and highlights',
      description: '零高亮器强依赖，内置文件头、语言标签、等宽行号、重点行强调与双层叠化复制按钮。',
      descriptionEn: 'Zero-highlighter block with file header, language badge, tabular line numbers, line emphasis, and icon-swap copy.',
      code: `<CodeBlock
  title="src/PublishAction.tsx"
  language="tsx"
  showLineNumbers
  highlightLines={[5, 6]}
  code={snippet}
/>`,
      preview: <CodeBlockBasicExample />,
    },
    {
      id: 'diff',
      title: 'Diff 增删差异对比',
      titleEn: 'Diff additions and deletions',
      description: '开启 diff 后自动识别行首 + / - 语义色并在顶栏统计增删行数，适合 Agent 代码审查场景。',
      descriptionEn: 'Highlights leading + and - lines with semantic tones and summarizes counts in the header for code reviews.',
      code: `<CodeBlock
  title="packages/react/src/Button.tsx"
  language="diff"
  diff
  showLineNumbers
  code={patch}
/>`,
      preview: <CodeBlockDiffExample />,
    },
    {
      id: 'collapsible',
      title: '长代码折叠与展开',
      titleEn: 'Collapsible overflow',
      description: '传入 maxLines 后自动在底部呈现柔和渐隐与展开/收起按钮，避免长配置撑爆页面。',
      descriptionEn: 'Caps visible lines with maxLines, rendering a bottom fade and accessible expand/collapse toggle.',
      code: `<CodeBlock
  title="packages/react/package.json"
  language="json"
  showLineNumbers
  maxLines={5}
  code={packageJson}
/>`,
      preview: <CodeBlockCollapsibleExample />,
    },
  ],
  resizable: [
    {
      id: 'horizontal',
      title: '左右可拖拽分栏',
      titleEn: 'Horizontal split panes',
      description: '拖拽手柄或聚焦后按方向键调节比例（Shift 1% 微调），双击或按 Enter 恢复初始占比；窄容器自动纵向堆叠。',
      descriptionEn: 'Drag the handle or use arrow keys (Shift for 1%), double-click or press Enter to reset, and auto-stack on narrow widths.',
      code: `<Resizable
  defaultSize={42}
  minSize={25}
  maxSize={75}
  style={{ height: 180 }}
  primary={<div>左栏</div>}
  secondary={<div>右栏</div>}
/>`,
      preview: <ResizableHorizontalExample />,
    },
    {
      id: 'vertical',
      title: '上下垂直分栏',
      titleEn: 'Vertical split panes',
      description: 'orientation="vertical" 适合编辑器与输出面板的上下分栏编排。',
      descriptionEn: 'orientation="vertical" fits stacked editor and output console layouts.',
      code: `<Resizable
  orientation="vertical"
  defaultSize={45}
  style={{ height: 220 }}
  primary={<div>上栏</div>}
  secondary={<div>下栏</div>}
/>`,
      preview: <ResizableVerticalExample />,
    },
    {
      id: 'controlled',
      title: '受控比例与预设切换',
      titleEn: 'Controlled ratio presets',
      description: '通过 size 与 onSizeChange 受控同步分栏比例，配合预设按钮一键切换布局。',
      descriptionEn: 'Control pane share with size and onSizeChange to wire layout preset buttons.',
      code: `<Resizable
  size={ratio}
  onSizeChange={setRatio}
  style={{ height: 140 }}
  primary={<div>主面板</div>}
  secondary={<div>辅助面板</div>}
/>`,
      preview: <ResizableControlledExample />,
    },
  ],
};
