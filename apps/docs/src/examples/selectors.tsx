import { useState } from 'react';
import { FileText, ListChecks, PanelsTopLeft, Trash2 } from 'lucide-react';
import {
  Button, Cascader, type CascaderOption, ColorPicker, Combobox, FormField, MultiSelect,
  type MultiSelectOption, Select, Slider, TreeSelect,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';
import { repoTreeNodes, typeOptions } from './shared';

const longOptions = [
  { value: 'document', label: '文档：产品说明、规范与发布记录' },
  { value: 'checklist', label: '清单：发布前检查与验收步骤' },
  { value: 'example', label: '范例：可运行的页面与组件示例' },
  { value: 'unavailable', label: '暂不可选的归档类型', disabled: true },
];

const comboboxRegions = [
  { value: 'cn-shanghai', label: '上海节点', group: '华东', description: '低延迟主区', keywords: ['shanghai', 'east'] },
  { value: 'cn-hangzhou', label: '杭州节点', group: '华东', description: '容灾备区', keywords: ['hangzhou'] },
  { value: 'cn-beijing', label: '北京节点', group: '华北', keywords: ['beijing', 'north'] },
  { value: 'cn-shenzhen', label: '深圳节点', group: '华南', keywords: ['shenzhen', 'south'] },
  { value: 'legacy-hk', label: '旧版归档节点', group: '其他', disabled: true },
];

function ComboboxBasic() {
  const [value, setValue] = useState('cn-shanghai');
  return <div className="doc-example-stack">
    <FormField label="部署区域">
      <Combobox value={value} onValueChange={setValue} options={comboboxRegions} placeholder="选择节点…" searchPlaceholder="输入城市或区域…" />
    </FormField>
    <span className="doc-example-note">当前值：{value}</span>
  </div>;
}

function ComboboxFilled() {
  const [value, setValue] = useState('');
  return <div className="doc-example-row">
    <Combobox value={value} onValueChange={setValue} options={comboboxRegions} size="sm" surface="filled" label="快速筛选区域" placeholder="按区域筛选" />
    {value && <Button size="sm" variant="ghost" onClick={() => setValue('')}>清除</Button>}
  </div>;
}

function ComboboxInvalid() {
  const [value, setValue] = useState('');
  return <FormField label="目标环境" error={value ? undefined : '请选择部署节点。'} required>
    <Combobox value={value} onValueChange={setValue} options={comboboxRegions} placeholder="请选择节点" />
  </FormField>;
}

function SliderBasic() {
  const [value, setValue] = useState([65]);
  return <div className="doc-example-stack">
    <FormField label={`输出音量（${value[0]}%）`}>
      <Slider value={value} onValueChange={setValue} min={0} max={100} step={5} />
    </FormField>
  </div>;
}

function SliderRange() {
  const [range, setRange] = useState([20, 75]);
  return <div className="doc-example-stack">
    <Slider value={range} onValueChange={setRange} min={0} max={100} step={5} minStepsBetweenThumbs={2} label={['最低阈值', '最高阈值']} />
    <span className="doc-example-note">当前区间：{range[0]} – {range[1]}</span>
  </div>;
}

function SliderStates() {
  return <div className="doc-example-stack">
    <Slider defaultValue={[40]} disabled label="已禁用滑块" />
    <FormField label="超时限制" error="请调整到 30 秒以内。">
      <Slider defaultValue={[45]} min={5} max={60} step={5} />
    </FormField>
  </div>;
}

const groupedSelectOptions = [
  {
    label: '内容类型',
    options: [
      { value: 'document', label: '文档', icon: <FileText size={15} /> },
      { value: 'checklist', label: '检查清单', icon: <ListChecks size={15} /> },
    ],
  },
  {
    label: '界面产物',
    options: [
      { value: 'example', label: '页面范例', icon: <PanelsTopLeft size={15} /> },
      { value: 'archived', label: '已归档模板', icon: <Trash2 size={15} />, disabled: true },
    ],
  },
];

function SelectGroupsIcons() {
  const [value, setValue] = useState('document');
  return <FormField label="资源分类">
    <Select value={value} onValueChange={setValue} groups={groupedSelectOptions} />
  </FormField>;
}

const multiSelectOptions: readonly MultiSelectOption[] = [
  { value: 'tokens', label: '设计 Token', group: '基础层', keywords: ['css', 'color'] },
  { value: 'motion', label: '动效曲线', group: '基础层', keywords: ['animation'] },
  { value: 'form', label: '表单控件', group: '组件层', keywords: ['input', 'select'] },
  { value: 'overlay', label: '浮层与菜单', group: '组件层', keywords: ['dialog', 'popover'] },
  { value: 'table', label: '数据表格', group: '组件层', keywords: ['grid'] },
  { value: 'legacy', label: '旧版兼容层', group: '已归档', disabled: true },
];

function MultiSelectBasic() {
  const [selected, setSelected] = useState<string[]>(['tokens', 'form']);
  return <div className="doc-example-stack">
    <FormField label="涉及模块">
      <MultiSelect options={multiSelectOptions} value={selected} onValueChange={setSelected} placeholder="搜索并选择模块" />
    </FormField>
    <p className="doc-example-note">已选值：{selected.length ? selected.join(', ') : '无'}</p>
  </div>;
}

function MultiSelectOverflow() {
  const [selected, setSelected] = useState<string[]>(['tokens', 'motion', 'form', 'overlay']);
  return <FormField label="最多显示 2 个标签">
    <MultiSelect options={multiSelectOptions} value={selected} onValueChange={setSelected} maxTagCount={2} />
  </FormField>;
}

function MultiSelectSurface() {
  const [selected, setSelected] = useState<string[]>(['table']);
  return <div className="doc-example-stack">
    <FormField label="填充表面">
      <MultiSelect surface="filled" options={multiSelectOptions} value={selected} onValueChange={setSelected} />
    </FormField>
    <FormField label="禁用状态">
      <MultiSelect disabled options={multiSelectOptions} defaultValue={['tokens']} />
    </FormField>
  </div>;
}

const regionOptions: readonly CascaderOption[] = [
  {
    value: 'cn-east',
    label: '华东大区',
    children: [
      {
        value: 'shanghai',
        label: '上海',
        children: [
          { value: 'pudong', label: '浦东节点' },
          { value: 'xuhui', label: '徐汇节点' },
        ],
      },
      {
        value: 'hangzhou',
        label: '杭州',
        children: [
          { value: 'xihu', label: '西湖节点' },
          { value: 'binjiang', label: '滨江节点', disabled: true },
        ],
      },
    ],
  },
  {
    value: 'cn-north',
    label: '华北大区',
    children: [
      {
        value: 'beijing',
        label: '北京',
        children: [
          { value: 'haidian', label: '海淀节点' },
          { value: 'chaoyang', label: '朝阳节点' },
        ],
      },
    ],
  },
];

function CascaderBasic() {
  const [path, setPath] = useState<string[]>(['cn-east', 'shanghai', 'pudong']);
  return <div className="doc-example-stack">
    <FormField label="部署区域">
      <Cascader options={regionOptions} value={path} onValueChange={next => setPath(next)} />
    </FormField>
    <p className="doc-example-note">当前路径：{path.length ? path.join(' > ') : '未选择'}</p>
  </div>;
}

function CascaderHover() {
  const [path, setPath] = useState<string[]>([]);
  return <FormField label="悬停展开">
    <Cascader options={regionOptions} expandTrigger="hover" value={path} onValueChange={next => setPath(next)} placeholder="鼠标悬停父级展开子列" />
  </FormField>;
}

function CascaderAnyLevel() {
  const [path, setPath] = useState<string[]>(['cn-north']);
  return <FormField label="允许选择任意级">
    <Cascader
      options={regionOptions}
      changeOnSelect
      value={path}
      onValueChange={next => setPath(next)}
      displayRender={labels => labels.join(' · ')}
    />
  </FormField>;
}

function ColorPickerBasic() {
  const [color, setColor] = useState('#16A34A');
  return <div className="doc-example-stack">
    <FormField label="主题强调色">
      <ColorPicker value={color} onValueChange={setColor} />
    </FormField>
    <p className="doc-example-note">已选色值：{color}</p>
  </div>;
}

function ColorPickerPresets() {
  const [color, setColor] = useState('#2563EB');
  return <FormField label="自定义品牌色卡">
    <ColorPicker
      value={color}
      onValueChange={setColor}
      presets={['#0F172A', '#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444']}
    />
  </FormField>;
}

function ColorPickerStates() {
  return <div className="doc-example-row">
    <ColorPicker defaultValue="#7C3AED" showText={false} label="紧凑色块" />
    <ColorPicker defaultValue="#DC2626" surface="filled" label="填充表面色块" />
    <ColorPicker defaultValue="#334155" disabled label="禁用取色器" />
  </div>;
}

function TreeSelectSingle() {
  const [val, setVal] = useState<string | null>('data-table');
  return <div className="doc-example-stack">
    <FormField label="目标源码节点">
      <TreeSelect nodes={repoTreeNodes} value={val} onValueChange={next => setVal(typeof next === 'string' ? next : null)} />
    </FormField>
    <p className="doc-example-note">当前值：{val ?? '未选择'}</p>
  </div>;
}

function TreeSelectMultiple() {
  const [vals, setVals] = useState<string[]>(['tree', 'data-table', 'roadmap']);
  return <FormField label="同步检查范围">
    <TreeSelect
      nodes={repoTreeNodes}
      multiple
      maxTagCount={2}
      value={vals}
      onValueChange={next => setVals(Array.isArray(next) ? next : [])}
    />
  </FormField>;
}

function TreeSelectStates() {
  return <div className="doc-example-stack">
    <FormField label="填充表面">
      <TreeSelect surface="filled" nodes={repoTreeNodes} defaultValue="tokens-json" />
    </FormField>
    <FormField label="禁用状态">
      <TreeSelect disabled nodes={repoTreeNodes} defaultValue="current" />
    </FormField>
  </div>;
}

function SelectBasic() {
  const [type, setType] = useState('');
  return <div className="doc-example-stack">
    <FormField label="资源类型">
      <Select value={type} onValueChange={setType} options={typeOptions} placeholder="请选择类型" />
    </FormField>
    <p className="doc-example-note">当前值：{type || '未选择'}</p>
  </div>;
}

function SelectStates() {
  return <div className="doc-example-stack">
    <FormField label="资源类型" required error="请选择一个类型。">
      <Select value="" onValueChange={() => {}} options={typeOptions} placeholder="请选择类型" />
    </FormField>
    <FormField label="不可用的选择器">
      <Select value="document" onValueChange={() => {}} options={typeOptions} disabled />
    </FormField>
  </div>;
}

function SelectLongOptions() {
  const [type, setType] = useState('document');
  return <FormField label="资源类型">
    <Select value={type} onValueChange={setType} options={longOptions} />
  </FormField>;
}

function SelectSurfaceSize() {
  const [type, setType] = useState('document');
  const [filter, setFilter] = useState('document');
  return <div className="doc-example-stack">
    <FormField label="资源类型">
      <Select surface="filled" value={type} onValueChange={setType} options={typeOptions} />
    </FormField>
    <FormField label="页面筛选">
      <Select surface="filled" size="sm" value={filter} onValueChange={setFilter} options={typeOptions} />
    </FormField>
  </div>;
}

export const selectorsExamples: Record<string, readonly PilotExample[]> = {
  select: [
    {
      id: 'basic',
      title: '受控选择',
      titleEn: 'Controlled select',
      description: '由调用方保存当前值；FormField 自动关联标签与说明。',
      descriptionEn: 'The caller stores the current value; FormField associates the label and hint automatically.',
      code: `import { useState } from 'react';

const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'checklist', label: '清单' },
  { value: 'example', label: '范例' },
];
const [type, setType] = useState('');

<div>
  <FormField label="资源类型">
    <Select value={type} onValueChange={setType} options={typeOptions} placeholder="请选择类型" />
  </FormField>
  <p>当前值：{type || '未选择'}</p>
</div>`,
      preview: <SelectBasic />,
    },
    {
      id: 'states',
      title: '错误与禁用',
      titleEn: 'Error and disabled states',
      description: '错误优先于 hint；禁用选择器不进入 Tab 顺序。',
      descriptionEn: 'Errors take precedence over hint; a disabled select stays out of the Tab order.',
      code: `const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'checklist', label: '清单' },
  { value: 'example', label: '范例' },
];

<FormField label="资源类型" required error="请选择一个类型。">
  <Select value="" onValueChange={() => {}} options={typeOptions} placeholder="请选择类型" />
</FormField>
<FormField label="不可用的选择器">
  <Select value="document" onValueChange={() => {}} options={typeOptions} disabled />
</FormField>`,
      preview: <SelectStates />,
    },
    {
      id: 'long-options',
      title: '长选项',
      titleEn: 'Long options',
      description: '浮层宽度受视口限制，长名称在选项内换行。',
      descriptionEn: 'The overlay is limited by the viewport width, and long names wrap inside the option.',
      code: `import { useState } from 'react';

const longOptions = [
  { value: 'document', label: '文档：产品说明、规范与发布记录' },
  { value: 'checklist', label: '清单：发布前检查与验收步骤' },
  { value: 'example', label: '范例：可运行的页面与组件示例' },
  { value: 'unavailable', label: '暂不可选的归档类型', disabled: true },
];
const [type, setType] = useState('document');

<FormField label="资源类型">
  <Select value={type} onValueChange={setType} options={longOptions} />
</FormField>`,
      preview: <SelectLongOptions />,
    },
    {
      id: 'surface-size',
      title: 'filled 与尺寸',
      titleEn: 'filled surface and sizes',
      description: 'surface=filled 用于强调或分组背景；表单字段用 md，页面 chrome 用 sm。',
      descriptionEn: 'surface=filled is for emphasis or a grouped background; use md in form fields and sm in page chrome.',
      code: `import { useState } from 'react';

const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'checklist', label: '清单' },
  { value: 'example', label: '范例' },
];
const [type, setType] = useState('document');
const [filter, setFilter] = useState('document');

<div>
  <FormField label="资源类型">
    <Select surface="filled" value={type} onValueChange={setType} options={typeOptions} />
  </FormField>
  <FormField label="页面筛选">
    <Select surface="filled" size="sm" value={filter} onValueChange={setFilter} options={typeOptions} />
  </FormField>
</div>`,
      preview: <SelectSurfaceSize />,
    },
    {
      id: 'groups-icons',
      title: '选项分组与项前图标',
      titleEn: 'Option groups and icons',
      description: '通过 groups 渲染分组标题与分隔线；option.icon 在下拉列表与选中触发器中同步呈现。',
      descriptionEn: 'Render labeled option groups and separators via groups; option.icon appears in both the list and the selected trigger.',
      code: `<Select value={value} onValueChange={setValue} groups={[
  {
    label: '内容类型',
    options: [
      { value: 'document', label: '文档', icon: <FileText size={15} /> },
      { value: 'checklist', label: '检查清单', icon: <ListChecks size={15} /> },
    ],
  },
  {
    label: '界面产物',
    options: [
      { value: 'example', label: '页面范例', icon: <PanelsTopLeft size={15} /> },
    ],
  },
]} />`,
      preview: <SelectGroupsIcons />,
    },
  ],
  combobox: [
    {
      id: 'basic',
      title: '分组与关键词过滤',
      titleEn: 'Groups and keyword filtering',
      description: '支持按 group 自动分组、中英文 keywords 搜索、禁用项跳过与 FormField 标签关联。',
      descriptionEn: 'Groups options by group, filters by keywords, skips disabled items, and inherits FormField context.',
      code: `const [value, setValue] = useState('cn-shanghai');

<FormField label="部署区域">
  <Combobox value={value} onValueChange={setValue} options={regions} placeholder="选择节点…" searchPlaceholder="输入城市或区域…" />
</FormField>`,
      preview: <ComboboxBasic />,
    },
    {
      id: 'filled',
      title: '紧凑柔底工具条',
      titleEn: 'Compact filled toolbar',
      description: 'size="sm" 与 surface="filled" 适配顶部筛选条，独立使用时传 label 提供可访问名称。',
      descriptionEn: 'size="sm" and surface="filled" fit filter toolbars; pass label for an accessible name outside FormField.',
      code: `<Combobox value={value} onValueChange={setValue} options={regions} size="sm" surface="filled" label="快速筛选区域" placeholder="按区域筛选" />`,
      preview: <ComboboxFilled />,
    },
    {
      id: 'invalid',
      title: '字段校验错误',
      titleEn: 'Field validation error',
      description: '在 FormField 内自动同步 aria-invalid 与错误描边。',
      descriptionEn: 'Synchronizes aria-invalid and error border automatically inside FormField.',
      code: `<FormField label="目标环境" error="请选择部署节点。" required>
  <Combobox value={value} onValueChange={setValue} options={regions} placeholder="请选择节点" />
</FormField>`,
      preview: <ComboboxInvalid />,
    },
  ],
  slider: [
    {
      id: 'basic',
      title: '单值步进滑块',
      titleEn: 'Single stepped slider',
      description: '受控数组值支持拖动与方向键步进，在 FormField 内自动关联标签。',
      descriptionEn: 'Controlled array value supports dragging and arrow-key stepping with automatic FormField label association.',
      code: `const [value, setValue] = useState([65]);

<FormField label={\`输出音量（\${value[0]}%）\`}>
  <Slider value={value} onValueChange={setValue} min={0} max={100} step={5} />
</FormField>`,
      preview: <SliderBasic />,
    },
    {
      id: 'range',
      title: '双滑块区间选择',
      titleEn: 'Range slider',
      description: '传入两项数组即启用双滑块，minStepsBetweenThumbs 防止上下界交叉。',
      descriptionEn: 'Pass a two-item array for a range slider; minStepsBetweenThumbs prevents thumbs from crossing.',
      code: `const [range, setRange] = useState([20, 75]);

<Slider value={range} onValueChange={setRange} min={0} max={100} step={5} minStepsBetweenThumbs={2} label={['最低阈值', '最高阈值']} />`,
      preview: <SliderRange />,
    },
    {
      id: 'states',
      title: '禁用与错误态',
      titleEn: 'Disabled and invalid states',
      description: 'disabled 禁用拖动与键盘操作，FormField 错误态同步高亮轨道与滑块。',
      descriptionEn: 'disabled blocks pointer and keyboard input; FormField errors highlight the range and thumb.',
      code: `<Slider defaultValue={[40]} disabled label="已禁用滑块" />
<FormField label="超时限制" error="请调整到 30 秒以内。">
  <Slider defaultValue={[45]} min={5} max={60} step={5} />
</FormField>`,
      preview: <SliderStates />,
    },
  ],
  'multi-select': [
    {
      id: 'basic',
      title: '可搜索分组多选',
      titleEn: 'Searchable grouped multi-select',
      description: '支持关键词过滤、多选勾选、标签移除与空搜索 Backspace 回删末项。',
      descriptionEn: 'Supports keyword filtering, multi-selection, chip removal, and Backspace removal on an empty search.',
      code: `<FormField label="涉及模块">
  <MultiSelect options={multiSelectOptions} value={selected} onValueChange={setSelected} placeholder="搜索并选择模块" />
</FormField>`,
      preview: <MultiSelectBasic />,
    },
    {
      id: 'overflow',
      title: '标签数量折叠（+N）',
      titleEn: 'Tag overflow folding (+N)',
      description: '通过 maxTagCount 限制可见标签数量，其余项自动折叠为 +N 胶囊。',
      descriptionEn: 'Limit visible tags with maxTagCount so extra selections collapse into a +N chip.',
      code: `<FormField label="最多显示 2 个标签">
  <MultiSelect options={multiSelectOptions} value={selected} onValueChange={setSelected} maxTagCount={2} />
</FormField>`,
      preview: <MultiSelectOverflow />,
    },
    {
      id: 'surface',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled state',
      description: '与 Input / Select 共享 outline / filled 表面及禁用状态。',
      descriptionEn: 'Shares outline / filled surfaces and disabled styling with Input and Select.',
      code: `<MultiSelect surface="filled" options={multiSelectOptions} value={selected} onValueChange={setSelected} />
<MultiSelect disabled options={multiSelectOptions} defaultValue={['tokens']} />`,
      preview: <MultiSelectSurface />,
    },
  ],
  cascader: [
    {
      id: 'basic',
      title: '三级路径选择',
      titleEn: 'Multi-level path selection',
      description: '逐级点击展开子列并选择叶节点，支持一键清空与键盘方向键跨列移动。',
      descriptionEn: 'Expand columns level by level to pick a leaf node with one-click clear and arrow-key column navigation.',
      code: `<FormField label="部署区域">
  <Cascader options={regionOptions} value={path} onValueChange={next => setPath(next)} />
</FormField>`,
      preview: <CascaderBasic />,
    },
    {
      id: 'hover',
      title: '悬停展开子列',
      titleEn: 'Expand on hover',
      description: 'expandTrigger="hover" 在指针悬停父级时自动展开下一列，点击叶节点确认。',
      descriptionEn: 'expandTrigger="hover" reveals child columns on pointer hover and commits on leaf click.',
      code: `<Cascader options={regionOptions} expandTrigger="hover" value={path} onValueChange={next => setPath(next)} />`,
      preview: <CascaderHover />,
    },
    {
      id: 'change-on-select',
      title: '任意级选中与自定义展示',
      titleEn: 'Change on select and custom display',
      description: '启用 changeOnSelect 可选中非叶父级，displayRender 自定义触发器路径文本。',
      descriptionEn: 'changeOnSelect commits parent nodes immediately, while displayRender formats the trigger label.',
      code: `<Cascader options={regionOptions} changeOnSelect value={path} onValueChange={setPath} displayRender={labels => labels.join(' · ')} />`,
      preview: <CascaderAnyLevel />,
    },
  ],
  'color-picker': [
    {
      id: 'basic',
      title: '色板、色相与 HEX 输入',
      titleEn: 'HSV board, hue slider, and HEX input',
      description: '纯原生 2D 饱和度/明度色板与色相滑块，支持拖拽、键盘微调与 HEX 输入规范化。',
      descriptionEn: 'Pure native 2D saturation/value board and hue slider with dragging, keyboard stepping, and HEX normalization.',
      code: `<FormField label="主题强调色">
  <ColorPicker value={color} onValueChange={setColor} />
</FormField>`,
      preview: <ColorPickerBasic />,
    },
    {
      id: 'presets',
      title: '自定义预设色卡',
      titleEn: 'Custom preset swatches',
      description: '通过 presets 传入品牌或语义调色板，当前命中色卡自动带选中环。',
      descriptionEn: 'Provide brand or semantic swatches via presets; the active swatch displays a focus-matched ring.',
      code: `<ColorPicker value={color} onValueChange={setColor} presets={['#0F172A', '#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444']} />`,
      preview: <ColorPickerPresets />,
    },
    {
      id: 'states',
      title: '紧凑触发、填充与禁用',
      titleEn: 'Compact trigger, filled, and disabled',
      description: 'showText={false} 仅渲染色块，支持 filled 表面与禁用态。',
      descriptionEn: 'Set showText={false} for a swatch-only trigger, alongside filled surface and disabled states.',
      code: `<ColorPicker defaultValue="#7C3AED" showText={false} label="紧凑色块" />
<ColorPicker defaultValue="#DC2626" surface="filled" label="填充表面色块" />
<ColorPicker defaultValue="#334155" disabled label="禁用取色器" />`,
      preview: <ColorPickerStates />,
    },
  ],
  'tree-select': [
    {
      id: 'basic',
      title: '单选可搜索树下拉',
      titleEn: 'Searchable single tree select',
      description: '在浮层内搜索并选中任意层级节点，选中后自动关闭并无滚动回焦。',
      descriptionEn: 'Search and pick any tree node in a popover that closes and returns focus without scrolling.',
      code: `<FormField label="目标源码节点">
  <TreeSelect nodes={repoTreeNodes} value={val} onValueChange={setVal} />
</FormField>`,
      preview: <TreeSelectSingle />,
    },
    {
      id: 'multiple',
      title: '多选级联勾选与 +N 折叠',
      titleEn: 'Multiple cascaded select with +N folding',
      description: '开启 multiple 自动在浮层内启用复选框级联勾选，触发器支持 maxTagCount 折叠溢出标签。',
      descriptionEn: 'multiple enables cascaded checkboxes inside the dropdown and folds extra chips into +N via maxTagCount.',
      code: `<TreeSelect nodes={repoTreeNodes} multiple maxTagCount={2} value={vals} onValueChange={setVals} />`,
      preview: <TreeSelectMultiple />,
    },
    {
      id: 'states',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled',
      description: '与其他选择器共享 filled 表面与禁用外观。',
      descriptionEn: 'Shares filled surface and disabled styling with other selectors.',
      code: `<TreeSelect surface="filled" nodes={repoTreeNodes} defaultValue="tokens-json" />
<TreeSelect disabled nodes={repoTreeNodes} defaultValue="current" />`,
      preview: <TreeSelectStates />,
    },
  ],
};
