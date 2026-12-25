import { useRef, useState } from 'react';
import { FileText, ListChecks, PanelsTopLeft } from 'lucide-react';
import {
  Accordion, Button, Card, Checkbox, CheckboxGroup, Form, FormField, RadioGroup, Rate, Separator,
  Switch, type TabOption, Tabs, TabsContent, TabsList, ToggleGroup, Transfer, type TransferItem,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';
import { typeOptions } from './shared';

function RadioGroupBasic() {
  const [value, setValue] = useState('document');
  return <FormField label="资源类型">
    <RadioGroup value={value} onValueChange={setValue} options={[
      { value: 'document', label: '文档' },
      { value: 'checklist', label: '清单' },
      { value: 'example', label: '范例' },
    ]} />
  </FormField>;
}

function RadioGroupHorizontal() {
  const [value, setValue] = useState('standard');
  return <FormField label="显示密度">
    <RadioGroup value={value} onValueChange={setValue} orientation="horizontal" options={[
      { value: 'compact', label: '紧凑' },
      { value: 'standard', label: '标准' },
      { value: 'spacious', label: '宽松' },
    ]} />
  </FormField>;
}

function RadioGroupStates() {
  const [value, setValue] = useState('');
  return <FormField label="资源类型" required error="请选择一个类型。">
    <RadioGroup value={value} onValueChange={setValue} options={[
      { value: 'document', label: '文档' },
      { value: 'checklist', label: '清单' },
      { value: 'archived', label: '已归档（不可选）', disabled: true },
    ]} />
  </FormField>;
}

function RadioGroupForm() {
  const [value, setValue] = useState('document');
  const [submitted, setSubmitted] = useState('');
  return <form className="doc-example-stack" onSubmit={event => {
    event.preventDefault();
    setSubmitted(String(new FormData(event.currentTarget).get('type') ?? ''));
  }}>
    <FormField label="资源类型" required>
      <RadioGroup name="type" value={value} onValueChange={setValue} options={typeOptions} />
    </FormField>
    <div className="doc-example-row"><Button type="submit" variant="secondary">提交表单</Button></div>
    <p className="doc-example-note">{submitted ? `已提交：${submitted}` : '尚未提交。'}</p>
  </form>;
}

function CheckboxBasic() {
  const [checked, setChecked] = useState(false);
  return <Checkbox checked={checked} onChange={event => setChecked(event.target.checked)}>接收发布通知</Checkbox>;
}

function CheckboxGroupLegacy() {
  const [selected, setSelected] = useState<string[]>(['document']);
  const toggle = (value: string) => setSelected(current => current.includes(value) ? current.filter(item => item !== value) : [...current, value]);
  return <div className="doc-example-stack">
    <Checkbox checked={selected.includes('document')} onChange={() => toggle('document')}>文档</Checkbox>
    <Checkbox checked={selected.includes('checklist')} onChange={() => toggle('checklist')}>清单</Checkbox>
    <Checkbox checked={selected.includes('example')} onChange={() => toggle('example')}>范例</Checkbox>
  </div>;
}

function CheckboxIndeterminateDemo() {
  const [state, setState] = useState<'none' | 'mixed' | 'all'>('mixed');
  return <div className="doc-example-stack">
    <Checkbox
      checked={state === 'all'}
      indeterminate={state === 'mixed'}
      onChange={() => setState(current => current === 'all' ? 'none' : 'all')}>
      同步全部子项
    </Checkbox>
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setState('none')}>未选</Button>
      <Button size="sm" variant="secondary" onClick={() => setState('mixed')}>半选</Button>
      <Button size="sm" variant="secondary" onClick={() => setState('all')}>全选</Button>
    </div>
  </div>;
}

const channelOptions = [
  { value: 'email', label: '邮件通知' },
  { value: 'webhook', label: 'Webhook 回调' },
  { value: 'digest', label: '周报汇总' },
  { value: 'sms', label: '短信通道（暂不可用）', disabled: true },
];

function CheckboxGroupDeclarativeDemo() {
  const [values, setValues] = useState<string[]>(['email', 'digest']);
  const [orientation, setOrientation] = useState<'vertical' | 'horizontal'>('horizontal');
  return <div className="doc-example-stack">
    <ToggleGroup label="排列方向" size="sm" value={orientation} onValueChange={next => setOrientation(next as 'vertical' | 'horizontal')}
      items={[{ value: 'horizontal', label: '水平' }, { value: 'vertical', label: '垂直' }]} />
    <CheckboxGroup label="通知通道" orientation={orientation} options={channelOptions} value={values} onValueChange={setValues} />
    <p className="doc-example-note">已选：{values.length ? values.join(', ') : '无'}</p>
  </div>;
}

const permissionItems = [
  { value: 'read', label: '查看文档' },
  { value: 'edit', label: '编辑草稿' },
  { value: 'publish', label: '发布版本' },
];

function CheckboxGroupSelectAllDemo() {
  const [selected, setSelected] = useState<string[]>(['read']);
  const allValues = permissionItems.map(item => item.value);
  const allChecked = selected.length === allValues.length;
  const indeterminate = selected.length > 0 && !allChecked;
  return <div className="doc-example-stack">
    <Checkbox
      checked={allChecked}
      indeterminate={indeterminate}
      onChange={event => setSelected(event.target.checked ? allValues : [])}>
      全选权限（{selected.length} / {allValues.length}）
    </Checkbox>
    <Separator />
    <CheckboxGroup label="成员权限" orientation="horizontal" options={permissionItems} value={selected} onValueChange={setSelected} />
  </div>;
}

function CheckboxGroupValidationDemo() {
  const [scopes, setScopes] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState('');
  function validate() {
    const message = scopes.length === 0 ? '请至少选择一项发布范围。' : '';
    setError(message);
    return { 'cg-scope': message };
  }
  return <Form className="doc-example-stack" validate={validate} onValidSubmit={() => setSubmitted(scopes.join('、'))}>
    <FormField id="cg-scope" label="发布范围" required error={error || undefined}>
      <CheckboxGroup value={scopes} onValueChange={next => { setScopes(next); if (error) setError(''); }}>
        <Checkbox value="web">Web 展示站</Checkbox>
        <Checkbox value="tokens">设计 Token</Checkbox>
        <Checkbox value="react">React 组件包</Checkbox>
      </CheckboxGroup>
    </FormField>
    <div className="doc-example-row">
      <Button type="submit" variant="secondary">校验提交</Button>
      {submitted && <span className="doc-example-note">已提交：{submitted}</span>}
    </div>
  </Form>;
}

function CheckboxStates() {
  return <div className="doc-example-stack">
    <Checkbox checked onChange={() => {}}>已选中的复选框</Checkbox>
    <Checkbox disabled>不可用的复选框</Checkbox>
  </div>;
}

function CheckboxGroupError() {
  const options = ['发布记录', '验收步骤', '回滚方案'];
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  return <form className="doc-example-stack" onSubmit={event => {
    event.preventDefault();
    setError(selected.length === 0 ? '至少选择一项检查项。' : '');
  }}>
    <FormField label="发布检查" required error={error || undefined}>
      <div className="doc-example-stack">
        {options.map(option => <Checkbox key={option} checked={selected.includes(option)}
          onChange={event => {
            setSelected(current => event.target.checked ? [...current, option] : current.filter(value => value !== option));
            if (error) setError('');
          }}>{option}</Checkbox>)}
      </div>
    </FormField>
    <div className="doc-example-row"><Button type="submit" variant="secondary">提交检查</Button></div>
    <p className="doc-example-note">{selected.length ? `已选：${selected.join('、')}` : '尚未选择。'}</p>
  </form>;
}

function SwitchBasic() {
  const [enabled, setEnabled] = useState(true);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <label htmlFor="pref-notifications">接收通知</label>
      <Switch id="pref-notifications" checked={enabled} onCheckedChange={setEnabled} />
    </div>
    <p className="doc-example-note">当前：{enabled ? '开启' : '关闭'}</p>
  </div>;
}

function SwitchLabels() {
  const [enabled, setEnabled] = useState(false);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <label htmlFor="pref-digest">每日摘要</label>
      <Switch id="pref-digest" checked={enabled} onCheckedChange={setEnabled} />
    </div>
    <p className="doc-example-note">用外部 label 显式关联，开关本身不渲染文字。</p>
  </div>;
}

function SwitchStates() {
  return <div className="doc-example-stack">
    <div className="doc-example-row"><label htmlFor="switch-on">已开启</label><Switch id="switch-on" defaultChecked /></div>
    <div className="doc-example-row"><label htmlFor="switch-off">已关闭</label><Switch id="switch-off" /></div>
    <div className="doc-example-row"><label htmlFor="switch-disabled">不可用</label><Switch id="switch-disabled" disabled /></div>
  </div>;
}

function AccordionSingle() {
  return <Accordion type="single" collapsible defaultValue="basics" items={[
    { value: 'basics', label: '基础说明', content: <p>折叠面板一次只展开一组内容。</p> },
    { value: 'rules', label: '使用规则', content: <p>标题按钮由键盘操作，内容区域按 DOM 顺序继续 Tab。</p> },
  ]} />;
}

function AccordionMultiple() {
  return <Accordion type="multiple" defaultValue={['tokens', 'a11y']} items={[
    { value: 'tokens', label: '设计 token', content: <p>颜色、尺度与状态由 token 驱动。</p> },
    { value: 'a11y', label: '可访问性', content: <p>标题按钮与内容区域由 Radix 维护。</p> },
  ]} />;
}

function AccordionDisabled() {
  const [value, setValue] = useState('overview');
  return <Accordion type="single" collapsible value={value} onValueChange={setValue} label="资源信息" items={[
    { value: 'overview', label: '概览', content: <p>受控展开项；由调用方保存当前值。</p> },
    { value: 'history', label: '历史（不可用）', content: <p>禁用内容。</p>, disabled: true },
  ]} />;
}

const rateTooltips = ['待改进', '较差', '一般', '满意', '极佳'];

function RateBasic() {
  const [score, setScore] = useState(4);
  return <div className="doc-example-stack">
    <FormField label="交互体验评分">
      <Rate value={score} onValueChange={setScore} tooltips={rateTooltips} />
    </FormField>
    <p className="doc-example-note">当前评分：{score} / 5</p>
  </div>;
}

function RateHalf() {
  const [score, setScore] = useState(3.5);
  return <div className="doc-example-stack">
    <FormField label="半星评分">
      <Rate allowHalf value={score} onValueChange={setScore} />
    </FormField>
    <p className="doc-example-note">精细分值：{score}</p>
  </div>;
}

function RateVariants() {
  return <div className="doc-example-stack">
    <FormField label="只读展示（大号）">
      <Rate readOnly size="lg" defaultValue={4.5} allowHalf />
    </FormField>
    <FormField label="自定义字符">
      <Rate defaultValue={3} character="♥" size="md" label="喜爱度" />
    </FormField>
  </div>;
}

const transferSeed: readonly TransferItem[] = [
  { key: 'tokens', label: '设计 Token', description: '颜色、圆角与间距语义' },
  { key: 'forms', label: '表单与校验', description: 'Input / Form / FormList' },
  { key: 'dates', label: '日期与时间', description: 'Calendar / DateRangePicker' },
  { key: 'tree', label: '树形与数据引擎', description: 'Tree / DataTable / Transfer' },
  { key: 'overlays', label: '浮层与菜单', description: 'Dialog / Popover / ContextMenu' },
  { key: 'deprecated', label: '旧版兼容层', description: '已锁定不可移入', disabled: true },
];

function TransferBasic() {
  const [targets, setTargets] = useState<string[]>(['tokens', 'forms']);
  return <div className="doc-example-stack">
    <Transfer dataSource={transferSeed} targetKeys={targets} onChange={next => setTargets(next)} titles={['可选能力', '已启用能力']} label="能力分配穿梭框" />
    <p className="doc-example-note">右侧已启用：{targets.join(', ') || '无'}</p>
  </div>;
}

function TransferSearchable() {
  const [targets, setTargets] = useState<string[]>(['tree']);
  return <Transfer
    dataSource={transferSeed}
    targetKeys={targets}
    onChange={next => setTargets(next)}
    searchable
    titles={['待分配模块', '目标清单']}
    label="可搜索穿梭框"
  />;
}

function TransferDisabled() {
  return <Transfer dataSource={transferSeed.slice(0, 4)} defaultTargetKeys={['tokens']} disabled label="禁用穿梭框" />;
}

function TabsVerticalDemo() {
  return <Tabs orientation="vertical" defaultValue="tokens">
    <TabsList label="垂直分组" items={[
      { value: 'tokens', label: '语义 Token' },
      { value: 'motion', label: '物理动效' },
      { value: 'a11y', label: '无障碍基线' },
    ]} />
    <TabsContent value="tokens"><Card padding="sm"><p className="doc-example-note">所有组件消费 tokens.json 单一来源变量。</p></Card></TabsContent>
    <TabsContent value="motion"><Card padding="sm"><p className="doc-example-note">所有浮层与指示器提供对称进退场与减少动效静音。</p></Card></TabsContent>
    <TabsContent value="a11y"><Card padding="sm"><p className="doc-example-note">覆盖 3px 焦点光环、键盘导航与 forced-colors 降级。</p></Card></TabsContent>
  </Tabs>;
}

function TabsEditableDemo() {
  const seq = useRef(4);
  const [tabs, setTabs] = useState<TabOption[]>([
    { value: 'tab-1', label: '概览', closable: false },
    { value: 'tab-2', label: '指标面板' },
    { value: 'tab-3', label: '变更日志' },
  ]);
  const [active, setActive] = useState('tab-1');

  function handleAdd() {
    const id = `tab-${seq.current++}`;
    setTabs(current => [...current, { value: id, label: `工作区 ${id.slice(4)}` }]);
    setActive(id);
  }

  function handleRemove(target: string) {
    setTabs(current => {
      const next = current.filter(item => item.value !== target);
      if (active === target && next.length > 0) setActive(next[next.length - 1].value);
      return next;
    });
  }

  return <Tabs value={active} onValueChange={setActive}>
    <TabsList editable label="可编辑工作区标签" items={tabs} onAdd={handleAdd} onRemove={handleRemove} />
    {tabs.map(item => (
      <TabsContent key={item.value} value={item.value}>
        <p className="doc-example-note">当前面板：{item.label}（共 {tabs.length} 个标签页）</p>
      </TabsContent>
    ))}
  </Tabs>;
}

function ToggleGroupSingle() {
  const [value, setValue] = useState('list');
  return <ToggleGroup type="single" label="视图" value={value} onValueChange={setValue} items={[
    { value: 'list', label: '列表' },
    { value: 'grid', label: '网格' },
  ]} />;
}

function ToggleGroupMultiple() {
  const [value, setValue] = useState<string[]>(['bold']);
  return <ToggleGroup type="multiple" label="文本格式" value={value} onValueChange={setValue} items={[
    { value: 'bold', label: '粗体' },
    { value: 'italic', label: '斜体' },
    { value: 'underline', label: '下划线' },
  ]} />;
}

function ToggleGroupSizes() {
  const [value, setValue] = useState('day');
  return <div className="doc-example-stack">
    <ToggleGroup type="single" label="范围" size="sm" value={value} onValueChange={setValue} items={[
      { value: 'day', label: '日' },
      { value: 'week', label: '周' },
      { value: 'month', label: '月' },
      { value: 'year', label: '年', disabled: true },
    ]} />
    <p className="doc-example-note">禁用项被方向键跳过。</p>
  </div>;
}

function ToggleGroupIcons() {
  const [view, setView] = useState('doc');
  return <div className="doc-example-stack">
    <ToggleGroup type="single" size="sm" iconOnly label="内容视图" value={view} onValueChange={setView} items={[
      { value: 'doc', label: <FileText size={16} aria-hidden="true" />, ariaLabel: '文档视图', title: '文档视图' },
      { value: 'list', label: <ListChecks size={16} aria-hidden="true" />, ariaLabel: '清单视图', title: '清单视图' },
      { value: 'board', label: <PanelsTopLeft size={16} aria-hidden="true" />, ariaLabel: '看板视图', title: '看板视图' },
    ]} />
    <p className="doc-example-note">当前视图：{view}</p>
  </div>;
}

function ToggleGroupRounded() {
  const [category, setCategory] = useState('all');
  return <div className="doc-example-stack">
    <ToggleGroup type="single" size="sm" shape="rounded" label="项目分类" value={category} onValueChange={setCategory} items={[
      { value: 'all', label: '全部 (14)' },
      { value: 'community', label: '社区与创作' },
      { value: 'tools', label: '工具与工作流' },
      { value: 'games', label: '游戏与世界观' },
      { value: 'infra', label: '研究与基础设施' },
    ]} />
    <p className="doc-example-note">当前分类：{category}</p>
  </div>;
}

function TabsBasic() {
  return <Tabs defaultValue="overview">
    <TabsList label="资源详情分组" items={[
      { value: 'overview', label: '概览' },
      { value: 'history', label: '历史' },
    ]} />
    <TabsContent value="overview"><p className="doc-example-note">概览：当前资源的摘要与关键状态。</p></TabsContent>
    <TabsContent value="history"><p className="doc-example-note">历史：只显示合成示例内容。</p></TabsContent>
  </Tabs>;
}

function TabsControlled() {
  const [tab, setTab] = useState('overview');
  return <div className="doc-example-stack">
    <Tabs value={tab} onValueChange={setTab}>
      <TabsList label="受控标签组" items={[
        { value: 'overview', label: '概览' },
        { value: 'history', label: '历史' },
      ]} />
      <TabsContent value="overview"><p className="doc-example-note">概览面板。</p></TabsContent>
      <TabsContent value="history"><p className="doc-example-note">历史面板。</p></TabsContent>
    </Tabs>
    <p className="doc-example-note">当前标签：{tab}</p>
  </div>;
}

function TabsDisabled() {
  return <Tabs defaultValue="overview">
    <TabsList label="带禁用项的标签组" items={[
      { value: 'overview', label: '概览' },
      { value: 'history', label: '历史' },
      { value: 'locked', label: '不可用', disabled: true },
    ]} />
    <TabsContent value="overview"><p className="doc-example-note">禁用项不会进入方向键与 Tab 顺序。</p></TabsContent>
    <TabsContent value="history"><p className="doc-example-note">历史面板。</p></TabsContent>
  </Tabs>;
}

function TabsSizes() {
  return <div className="doc-example-stack">
    <Card tone="muted" padding="sm">
      <Tabs defaultValue="overview">
        <TabsList size="sm" label="紧凑标签组" items={[
          { value: 'overview', label: '概览' },
          { value: 'history', label: '历史' },
        ]} />
        <TabsContent value="overview"><p className="doc-example-note">sm：用于卡片工具栏与紧凑参考区。</p></TabsContent>
        <TabsContent value="history"><p className="doc-example-note">历史面板。</p></TabsContent>
      </Tabs>
    </Card>
    <Tabs defaultValue="overview">
      <TabsList size="lg" label="大尺寸标签组" items={[
        { value: 'overview', label: '概览' },
        { value: 'history', label: '历史' },
      ]} />
      <TabsContent value="overview"><p className="doc-example-note">lg：用于页面级分区，与卡片工具栏分开使用。</p></TabsContent>
      <TabsContent value="history"><p className="doc-example-note">历史面板。</p></TabsContent>
    </Tabs>
  </div>;
}

export const choiceControlsExamples: Record<string, readonly PilotExample[]> = {
  tabs: [
    {
      id: 'basic',
      title: '非受控标签',
      titleEn: 'Uncontrolled tabs',
      description: '默认显示第一个标签；TabsList 的 items 定义标签名称。',
      descriptionEn: 'Shows the first tab by default; the TabsList items define the tab names.',
      code: `<Tabs defaultValue="overview">
  <TabsList label="资源详情分组" items={[
    { value: 'overview', label: '概览' },
    { value: 'history', label: '历史' },
  ]} />
  <TabsContent value="overview"><p>概览：当前资源的摘要与关键状态。</p></TabsContent>
  <TabsContent value="history"><p>历史：只显示合成示例内容。</p></TabsContent>
</Tabs>`,
      preview: <TabsBasic />,
    },
    {
      id: 'controlled',
      title: '受控标签',
      titleEn: 'Controlled tabs',
      description: 'value / onValueChange 由调用方持有，适合与路由或筛选联动。',
      descriptionEn: 'The caller owns value / onValueChange, which suits routing or filter synchronization.',
      code: `import { useState } from 'react';

const [tab, setTab] = useState('overview');

<div>
  <Tabs value={tab} onValueChange={setTab}>
    <TabsList label="受控标签组" items={[
      { value: 'overview', label: '概览' },
      { value: 'history', label: '历史' },
    ]} />
    <TabsContent value="overview"><p>概览面板。</p></TabsContent>
    <TabsContent value="history"><p>历史面板。</p></TabsContent>
  </Tabs>
  <p>当前标签：{tab}</p>
</div>`,
      preview: <TabsControlled />,
    },
    {
      id: 'disabled',
      title: '禁用项与键盘',
      titleEn: 'Disabled tabs and keyboard',
      description: '禁用标签被方向键与 Tab 顺序跳过，焦点与选中分别呈现。',
      descriptionEn: 'Disabled tabs are skipped by arrow keys and the Tab order; focus and selection are presented separately.',
      code: `<Tabs defaultValue="overview">
  <TabsList label="带禁用项的标签组" items={[
    { value: 'overview', label: '概览' },
    { value: 'history', label: '历史' },
    { value: 'locked', label: '不可用', disabled: true },
  ]} />
  <TabsContent value="overview"><p>禁用项不会进入方向键与 Tab 顺序。</p></TabsContent>
  <TabsContent value="history"><p>历史面板。</p></TabsContent>
</Tabs>`,
      preview: <TabsDisabled />,
    },
    {
      id: 'sizes',
      title: '尺寸与组合',
      titleEn: 'Sizes and composition',
      description: 'size 提供 sm / md / lg；卡片工具栏用 sm，页面分区用 lg，同页不混用。',
      descriptionEn: 'size offers sm / md / lg; use sm in card toolbars and lg in page sections, and do not mix them on the same page.',
      code: `<Card tone="muted" padding="sm">
  <Tabs defaultValue="overview">
    <TabsList size="sm" label="紧凑标签组" items={[
      { value: 'overview', label: '概览' },
      { value: 'history', label: '历史' },
    ]} />
    <TabsContent value="overview"><p>sm：用于卡片工具栏与紧凑参考区。</p></TabsContent>
    <TabsContent value="history"><p>历史面板。</p></TabsContent>
  </Tabs>
</Card>
<Tabs defaultValue="overview">
  <TabsList size="lg" label="大尺寸标签组" items={[
    { value: 'overview', label: '概览' },
    { value: 'history', label: '历史' },
  ]} />
  <TabsContent value="overview"><p>lg：用于页面级分区，与卡片工具栏分开使用。</p></TabsContent>
  <TabsContent value="history"><p>历史面板。</p></TabsContent>
</Tabs>`,
      preview: <TabsSizes />,
    },
    {
      id: 'vertical',
      title: '垂直侧栏标签页',
      titleEn: 'Vertical orientation tabs',
      description: 'orientation="vertical" 将标签轨排布于左侧，640px 以下窄屏自动回退水平折行。',
      descriptionEn: 'orientation="vertical" stacks tabs along the left rail and collapses horizontally below 640px.',
      code: `<Tabs orientation="vertical" defaultValue="tokens">
  <TabsList label="垂直分组" items={items} />
  <TabsContent value="tokens">...</TabsContent>
</Tabs>`,
      preview: <TabsVerticalDemo />,
    },
    {
      id: 'editable',
      title: '可编辑动态增删标签',
      titleEn: 'Editable add/remove tabs',
      description: 'editable 搭配 onAdd / onRemove 支持动态新增与关闭标签（支持单项 closable={false} 锁定）。',
      descriptionEn: 'editable pairs with onAdd / onRemove for dynamic tab creation and closing (with per-tab closable={false}).',
      code: `<Tabs value={active} onValueChange={setActive}>
  <TabsList editable label="可编辑工作区标签" items={tabs} onAdd={handleAdd} onRemove={handleRemove} />
</Tabs>`,
      preview: <TabsEditableDemo />,
    },
  ],
  'radio-group': [
    {
      id: 'basic',
      title: '基础单选',
      titleEn: 'Basic radio group',
      description: '方向键移动即选中；FormField 自动关联标签、说明与错误。',
      descriptionEn: 'Arrow keys move and select; FormField associates the label, hint, and error automatically.',
      code: `import { useState } from 'react';

const [value, setValue] = useState('document');

<FormField label="资源类型">
  <RadioGroup value={value} onValueChange={setValue} options={[
    { value: 'document', label: '文档' },
    { value: 'checklist', label: '清单' },
    { value: 'example', label: '范例' },
  ]} />
</FormField>`,
      preview: <RadioGroupBasic />,
    },
    {
      id: 'horizontal',
      title: '横向排列',
      titleEn: 'Horizontal layout',
      description: 'orientation="horizontal" 用于紧凑选项。',
      descriptionEn: 'Use orientation="horizontal" for compact options.',
      code: `const [value, setValue] = useState('standard');

<FormField label="显示密度">
  <RadioGroup value={value} onValueChange={setValue} orientation="horizontal" options={[
    { value: 'compact', label: '紧凑' },
    { value: 'standard', label: '标准' },
    { value: 'spacious', label: '宽松' },
  ]} />
</FormField>`,
      preview: <RadioGroupHorizontal />,
    },
    {
      id: 'states',
      title: '必填与禁用',
      titleEn: 'Required and disabled states',
      description: 'error 优先于 hint；禁用项被方向键跳过。',
      descriptionEn: 'error takes precedence over hint; disabled options are skipped by arrow keys.',
      code: `const [value, setValue] = useState('');

<FormField label="资源类型" required error="请选择一个类型。">
  <RadioGroup value={value} onValueChange={setValue} options={[
    { value: 'document', label: '文档' },
    { value: 'checklist', label: '清单' },
    { value: 'archived', label: '已归档（不可选）', disabled: true },
  ]} />
</FormField>`,
      preview: <RadioGroupStates />,
    },
    {
      id: 'form',
      title: '表单提交',
      titleEn: 'Form submission',
      description: 'name 让单选值进入原生表单提交；required 由字段上下文传给控件。',
      descriptionEn: 'name lets the radio value join native form submission; required reaches the control through the field context.',
      code: `import { useState } from 'react';

const [value, setValue] = useState('document');
const [submitted, setSubmitted] = useState('');

<form onSubmit={event => {
  event.preventDefault();
  setSubmitted(String(new FormData(event.currentTarget).get('type') ?? ''));
}}>
  <FormField label="资源类型" required>
    <RadioGroup name="type" value={value} onValueChange={setValue} options={[
      { value: 'document', label: '文档' },
      { value: 'checklist', label: '清单' },
      { value: 'example', label: '范例' },
    ]} />
  </FormField>
  <div><Button type="submit" variant="secondary">提交表单</Button></div>
  <p>{submitted ? '已提交：' + submitted : '尚未提交。'}</p>
</form>`,
      preview: <RadioGroupForm />,
    },
  ],
  checkbox: [
    {
      id: 'basic',
      title: '单个复选',
      titleEn: 'Single checkbox',
      description: '原生 checkbox 与键盘行为；children 提供可见标签。',
      descriptionEn: 'Native checkbox and keyboard behavior; children provide the visible label.',
      code: `import { useState } from 'react';

const [checked, setChecked] = useState(false);

<Checkbox checked={checked} onChange={event => setChecked(event.target.checked)}>接收发布通知</Checkbox>`,
      preview: <CheckboxBasic />,
    },
    {
      id: 'group',
      title: '复选组',
      titleEn: 'Checkbox group',
      description: '多选用受控数组维护；每个复选框独立聚焦。',
      descriptionEn: 'Multi-select is maintained as a controlled array; each checkbox receives focus independently.',
      code: `const [selected, setSelected] = useState<string[]>(['document']);
const toggle = (value: string) => setSelected(current =>
  current.includes(value) ? current.filter(item => item !== value) : [...current, value]);

<div>
  <Checkbox checked={selected.includes('document')} onChange={() => toggle('document')}>文档</Checkbox>
  <Checkbox checked={selected.includes('checklist')} onChange={() => toggle('checklist')}>清单</Checkbox>
  <Checkbox checked={selected.includes('example')} onChange={() => toggle('example')}>范例</Checkbox>
</div>`,
      preview: <CheckboxGroupLegacy />,
    },
    {
      id: 'indeterminate',
      title: '半选态',
      titleEn: 'Indeterminate state',
      description: 'indeterminate 同步原生半选状态与 aria-checked="mixed"，用于全选 / 部分选中联动。',
      descriptionEn: 'indeterminate syncs the native indeterminate property and aria-checked="mixed" for select-all controls.',
      code: `<Checkbox checked={state === 'all'} indeterminate={state === 'mixed'} onChange={() => toggleAll()}>
  同步全部子项
</Checkbox>`,
      preview: <CheckboxIndeterminateDemo />,
    },
    {
      id: 'states',
      title: '选中与禁用',
      titleEn: 'Checked and disabled states',
      description: '禁用不进入 Tab 顺序；选中态与焦点分别呈现。',
      descriptionEn: 'A disabled checkbox stays out of the Tab order; checked state and focus are presented separately.',
      code: `<div>
  <Checkbox checked onChange={() => {}}>已选中的复选框</Checkbox>
  <Checkbox disabled>不可用的复选框</Checkbox>
</div>`,
      preview: <CheckboxStates />,
    },
    {
      id: 'validation',
      title: '复选组校验',
      titleEn: 'Checkbox group validation',
      description: '组内多个复选框由调用方校验；错误通过 FormField 关联并以 alert 播报。',
      descriptionEn: 'The caller validates the checkboxes in the group; the error is associated through FormField and announced as an alert.',
      code: `import { useState } from 'react';

const options = ['发布记录', '验收步骤', '回滚方案'];
const [selected, setSelected] = useState<string[]>([]);
const [error, setError] = useState('');

<form onSubmit={event => {
  event.preventDefault();
  setError(selected.length === 0 ? '至少选择一项检查项。' : '');
}}>
  <FormField label="发布检查" required error={error || undefined}>
    <div>
      {options.map(option => <Checkbox key={option} checked={selected.includes(option)}
        onChange={event => setSelected(current =>
          event.target.checked ? [...current, option] : current.filter(value => value !== option))}>
        {option}
      </Checkbox>)}
    </div>
  </FormField>
  <div><Button type="submit" variant="secondary">提交检查</Button></div>
  <p>{selected.length ? '已选：' + selected.join('、') : '尚未选择。'}</p>
</form>`,
      preview: <CheckboxGroupError />,
    },
  ],
  'checkbox-group': [
    {
      id: 'basic',
      title: '声明式选项与方向',
      titleEn: 'Declarative options and orientation',
      description: '传入 options 与受控 value / onValueChange，支持水平折行与垂直排布以及单项禁用。',
      descriptionEn: 'Pass declarative options with controlled value / onValueChange, vertical or horizontal orientation, and per-item disabled state.',
      code: `<CheckboxGroup
  label="通知通道"
  orientation="horizontal"
  options={[
    { value: 'email', label: '邮件通知' },
    { value: 'webhook', label: 'Webhook 回调' },
    { value: 'digest', label: '周报汇总' },
    { value: 'sms', label: '短信通道（暂不可用）', disabled: true },
  ]}
  value={values}
  onValueChange={setValues}
/>`,
      preview: <CheckboxGroupDeclarativeDemo />,
    },
    {
      id: 'select-all',
      title: '全选与半选联动',
      titleEn: 'Select all and indeterminate',
      description: '结合 Checkbox indeterminate 实现批量全选、部分选中与清空联动。',
      descriptionEn: 'Pair Checkbox indeterminate with CheckboxGroup for select-all, mixed, and clear-all coordination.',
      code: `<Checkbox
  checked={allChecked}
  indeterminate={selected.length > 0 && !allChecked}
  onChange={e => setSelected(e.target.checked ? allValues : [])}>
  全选权限
</Checkbox>
<CheckboxGroup label="成员权限" orientation="horizontal" options={permissionItems} value={selected} onValueChange={setSelected} />`,
      preview: <CheckboxGroupSelectAllDemo />,
    },
    {
      id: 'validation',
      title: '表单字段关联与校验',
      titleEn: 'FormField association and validation',
      description: '支持 children 组合子项，并自动继承 FormField 的标签、错误态与 alert 播报。',
      descriptionEn: 'Supports composed Checkbox children and automatically inherits FormField label, error styling, and alert semantics.',
      code: `<Form validate={validate} onValidSubmit={submit}>
  <FormField id="cg-scope" label="发布范围" required error={error}>
    <CheckboxGroup value={scopes} onValueChange={setScopes}>
      <Checkbox value="web">Web 展示站</Checkbox>
      <Checkbox value="tokens">设计 Token</Checkbox>
      <Checkbox value="react">React 组件包</Checkbox>
    </CheckboxGroup>
  </FormField>
  <Button type="submit" variant="secondary">校验提交</Button>
</Form>`,
      preview: <CheckboxGroupValidationDemo />,
    },
  ],
  switch: [
    {
      id: 'basic',
      title: '受控开关',
      titleEn: 'Controlled switch',
      description: 'checked / onCheckedChange 由调用方持有。',
      descriptionEn: 'The caller owns checked / onCheckedChange.',
      code: `import { useState } from 'react';

const [enabled, setEnabled] = useState(true);

<div>
  <div>
    <label htmlFor="pref-notifications">接收通知</label>
    <Switch id="pref-notifications" checked={enabled} onCheckedChange={setEnabled} />
  </div>
  <p>当前：{enabled ? '开启' : '关闭'}</p>
</div>`,
      preview: <SwitchBasic />,
    },
    {
      id: 'labels',
      title: '标签关联',
      titleEn: 'Label association',
      description: 'Switch 不渲染文字，用外部 label 的 htmlFor 关联。',
      descriptionEn: 'Switch renders no text; associate an external label through htmlFor.',
      code: `const [enabled, setEnabled] = useState(false);

<div>
  <label htmlFor="pref-digest">每日摘要</label>
  <Switch id="pref-digest" checked={enabled} onCheckedChange={setEnabled} />
</div>`,
      preview: <SwitchLabels />,
    },
    {
      id: 'states',
      title: '状态',
      titleEn: 'States',
      description: '非受控、选中与禁用三种状态。',
      descriptionEn: 'Uncontrolled, checked, and disabled states.',
      code: `<div>
  <div><label htmlFor="switch-on">已开启</label><Switch id="switch-on" defaultChecked /></div>
  <div><label htmlFor="switch-off">已关闭</label><Switch id="switch-off" /></div>
  <div><label htmlFor="switch-disabled">不可用</label><Switch id="switch-disabled" disabled /></div>
</div>`,
      preview: <SwitchStates />,
    },
  ],
  accordion: [
    {
      id: 'single',
      title: '单开折叠',
      titleEn: 'Single-open accordion',
      description: 'type="single" 一次只展开一项；collapsible 允许收起。',
      descriptionEn: 'type="single" opens one item at a time; collapsible allows it to collapse.',
      code: `<Accordion type="single" collapsible defaultValue="basics" items={[
  { value: 'basics', label: '基础说明', content: <p>折叠面板一次只展开一组内容。</p> },
  { value: 'rules', label: '使用规则', content: <p>标题按钮由键盘操作，内容区域按 DOM 顺序继续 Tab。</p> },
]} />`,
      preview: <AccordionSingle />,
    },
    {
      id: 'multiple',
      title: '多开折叠',
      titleEn: 'Multiple-open accordion',
      description: 'type="multiple" 可同时展开多项，value 为数组。',
      descriptionEn: 'type="multiple" opens several items at once, and value is an array.',
      code: `<Accordion type="multiple" defaultValue={['tokens', 'a11y']} items={[
  { value: 'tokens', label: '设计 token', content: <p>颜色、尺度与状态由 token 驱动。</p> },
  { value: 'a11y', label: '可访问性', content: <p>标题按钮与内容区域由 Radix 维护。</p> },
]} />`,
      preview: <AccordionMultiple />,
    },
    {
      id: 'disabled',
      title: '受控与禁用',
      titleEn: 'Controlled value and disabled items',
      description: '受控 value / onValueChange；禁用项不可展开。',
      descriptionEn: 'Controlled value / onValueChange; disabled items cannot be expanded.',
      code: `const [value, setValue] = useState('overview');

<Accordion type="single" collapsible value={value} onValueChange={setValue} label="资源信息" items={[
  { value: 'overview', label: '概览', content: <p>受控展开项；由调用方保存当前值。</p> },
  { value: 'history', label: '历史（不可用）', content: <p>禁用内容。</p>, disabled: true },
]} />`,
      preview: <AccordionDisabled />,
    },
  ],
  'toggle-group': [
    {
      id: 'single',
      title: '单选分段',
      titleEn: 'Single-select segmented control',
      description: 'radiogroup 语义，方向键移动即选中。',
      descriptionEn: 'radiogroup semantics; arrow keys move and select.',
      code: `const [value, setValue] = useState('list');

<ToggleGroup type="single" label="视图" value={value} onValueChange={setValue} items={[
  { value: 'list', label: '列表' },
  { value: 'grid', label: '网格' },
]} />`,
      preview: <ToggleGroupSingle />,
    },
    {
      id: 'multiple',
      title: '多选工具条',
      titleEn: 'Multi-select toolbar',
      description: 'toolbar / aria-pressed 语义，方向键只移动焦点。',
      descriptionEn: 'toolbar / aria-pressed semantics; arrow keys only move focus.',
      code: `const [value, setValue] = useState<string[]>(['bold']);

<ToggleGroup type="multiple" label="文本格式" value={value} onValueChange={setValue} items={[
  { value: 'bold', label: '粗体' },
  { value: 'italic', label: '斜体' },
  { value: 'underline', label: '下划线' },
]} />`,
      preview: <ToggleGroupMultiple />,
    },
    {
      id: 'sizes',
      title: '尺寸与禁用',
      titleEn: 'Sizes and disabled states',
      description: 'size="sm" 用于紧凑工具条；禁用项被跳过。',
      descriptionEn: 'size="sm" suits compact toolbars; disabled items are skipped.',
      code: `const [value, setValue] = useState('day');

<ToggleGroup type="single" label="范围" size="sm" value={value} onValueChange={setValue} items={[
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
  { value: 'year', label: '年', disabled: true },
]} />`,
      preview: <ToggleGroupSizes />,
    },
    {
      id: 'icons',
      title: '纯图标分段',
      titleEn: 'Icon-only segments',
      description: 'iconOnly 对齐等宽图标格，配合 ariaLabel 与 title 补齐可访问名称和提示。',
      descriptionEn: 'iconOnly creates compact equal-width icon cells, paired with ariaLabel and title for accessible names and tooltips.',
      code: `const [view, setView] = useState('doc');

<ToggleGroup type="single" size="sm" iconOnly label="内容视图" value={view} onValueChange={setView} items={[
  { value: 'doc', label: <FileText size={16} aria-hidden="true" />, ariaLabel: '文档视图', title: '文档视图' },
  { value: 'list', label: <ListChecks size={16} aria-hidden="true" />, ariaLabel: '清单视图', title: '清单视图' },
  { value: 'board', label: <PanelsTopLeft size={16} aria-hidden="true" />, ariaLabel: '看板视图', title: '看板视图' },
]} />`,
      preview: <ToggleGroupIcons />,
    },
    {
      id: 'rounded',
      title: '圆角折行筛选',
      titleEn: 'Rounded multi-row filter',
      description: 'shape="rounded" 用于选项较多或窄屏折行的筛选条，保持边缘规整。',
      descriptionEn: 'shape="rounded" keeps edges tidy for denser filter groups that wrap on narrow screens.',
      code: `const [category, setCategory] = useState('all');

<ToggleGroup type="single" size="sm" shape="rounded" label="项目分类" value={category} onValueChange={setCategory} items={[
  { value: 'all', label: '全部 (14)' },
  { value: 'community', label: '社区与创作' },
  { value: 'tools', label: '工具与工作流' },
  { value: 'games', label: '游戏与世界观' },
  { value: 'infra', label: '研究与基础设施' },
]} />`,
      preview: <ToggleGroupRounded />,
    },
  ],
  rate: [
    {
      id: 'basic',
      title: '基础星级与语义提示',
      titleEn: 'Basic star rating with tooltips',
      description: '点击或方向键评分，再次点击当前分值可清空，并同步显示语义提示文案。',
      descriptionEn: 'Rate with pointer or arrow keys, click the active value again to clear, and show semantic tooltips.',
      code: `<FormField label="交互体验评分">
  <Rate value={score} onValueChange={setScore} tooltips={['待改进', '较差', '一般', '满意', '极佳']} />
</FormField>`,
      preview: <RateBasic />,
    },
    {
      id: 'half',
      title: '半星精细评分',
      titleEn: 'Half-star precision',
      description: '启用 allowHalf 支持 0.5 步进，键盘方向键同样按半星增减。',
      descriptionEn: 'allowHalf enables 0.5 steps for both pointer clicks and keyboard arrow keys.',
      code: `<FormField label="半星评分">
  <Rate allowHalf value={score} onValueChange={setScore} />
</FormField>`,
      preview: <RateHalf />,
    },
    {
      id: 'variants',
      title: '只读展示与自定义字符',
      titleEn: 'Read-only and custom character',
      description: 'readOnly 用于纯结果展示，character 可替换为任意符号或图标。',
      descriptionEn: 'Use readOnly for static displays and character to substitute any symbol or icon.',
      code: `<Rate readOnly size="lg" defaultValue={4.5} allowHalf />
<Rate defaultValue={3} character="♥" label="喜爱度" />`,
      preview: <RateVariants />,
    },
  ],
  transfer: [
    {
      id: 'basic',
      title: '左右双栏穿梭',
      titleEn: 'Dual-pane transfer',
      description: '支持全选半选联动、禁用条目保护与中间双向移入移出操作。',
      descriptionEn: 'Supports select-all indeterminate checkboxes, disabled item protection, and bidirectional transfer controls.',
      code: `<Transfer dataSource={transferSeed} targetKeys={targets} onChange={setTargets} titles={['可选能力', '已启用能力']} />`,
      preview: <TransferBasic />,
    },
    {
      id: 'searchable',
      title: '双栏搜索过滤',
      titleEn: 'Searchable transfer panes',
      description: 'searchable 为左右两栏提供独立关键词过滤，全选仅作用于当前可见可用条目。',
      descriptionEn: 'searchable adds independent per-pane search inputs where select-all applies to visible enabled items.',
      code: `<Transfer dataSource={transferSeed} targetKeys={targets} onChange={setTargets} searchable />`,
      preview: <TransferSearchable />,
    },
    {
      id: 'disabled',
      title: '整体禁用态',
      titleEn: 'Disabled state',
      description: 'disabled 禁用两栏勾选与全部穿梭操作按钮。',
      descriptionEn: 'disabled locks both panes and all transfer action controls.',
      code: `<Transfer dataSource={transferSeed.slice(0, 4)} defaultTargetKeys={['tokens']} disabled />`,
      preview: <TransferDisabled />,
    },
  ],
};
