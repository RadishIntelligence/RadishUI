import { useRef, useState } from 'react';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Button, Card, DatePicker, Form, FormField, type FormLayout, FormList, IconButton, Input, Select, Switch, Textarea,
  ToggleGroup,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

function ButtonVariants() {
  return <div className="doc-example-row">
    <Button>发布资源</Button>
    <Button variant="soft">保存草稿</Button>
    <Button variant="secondary">预览</Button>
    <Button variant="outline">导出</Button>
    <Button variant="ghost">取消</Button>
    <Button variant="danger">删除</Button>
    <Button variant="danger-soft">撤销</Button>
  </div>;
}

function ButtonSizes() {
  return <div className="doc-example-row">
    <Button size="sm">小号操作</Button>
    <Button>标准操作</Button>
    <Button size="lg">展示主操作</Button>
  </div>;
}

function ButtonStates() {
  return <div className="doc-example-row">
    <Button loading>保存中</Button>
    <Button disabled>不可用</Button>
  </div>;
}

function ButtonAsChild() {
  return <div className="doc-example-row">
    <Button asChild><a href="#/resources">进入资源库</a></Button>
    <Button asChild variant="secondary"><a href="#/catalog">浏览组件目录</a></Button>
    <Button asChild variant="ghost" disabled><a href="#/catalog">暂不可用</a></Button>
  </div>;
}

function ButtonFormSubmit() {
  const [submitted, setSubmitted] = useState('');
  return <form className="doc-example-stack" onSubmit={event => {
    event.preventDefault();
    setSubmitted(String(new FormData(event.currentTarget).get('name') ?? ''));
  }}>
    <FormField label="资源名称">
      <Input name="name" defaultValue="发布检查清单" />
    </FormField>
    <div className="doc-example-row">
      <Button type="submit">保存资源</Button>
      <Button variant="secondary" onClick={() => setSubmitted('')}>清除结果</Button>
    </div>
    <p className="doc-example-note">{submitted ? `已提交：${submitted}` : '尚未提交。'}</p>
  </form>;
}

function FormFieldBasic() {
  return <FormField label="资源名称" hint="最多 60 个字符；名称不可重复。">
    <Input placeholder="例如：发布检查清单" />
  </FormField>;
}

function FormFieldError() {
  return <FormField label="资源名称" required error="名称不能为空。">
    <Input placeholder="请输入资源名称" />
  </FormField>;
}

function FormFieldGroup() {
  return <div className="doc-example-stack">
    <FormField label="资源名称">
      <Input placeholder="例如：发布检查清单" />
    </FormField>
    <FormField label="资源说明">
      <Textarea rows={3} placeholder="一句话说明用途" />
    </FormField>
  </div>;
}

function FormBasic() {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [created, setCreated] = useState('');
  function validate() {
    const message = name.trim() ? '' : '请输入资源名称。';
    setError(message);
    return { 'form-basic-name': message };
  }
  return <Form className="doc-example-stack" validate={validate} onValidSubmit={() => setCreated(name.trim())}>
    <FormField id="form-basic-name" label="资源名称" required error={error}>
      <Input value={name} maxLength={120} onChange={event => { setName(event.target.value); setError(''); }} />
    </FormField>
    <div className="doc-example-row">
      <Button type="submit">创建资源</Button>
      <Button variant="secondary" onClick={() => { setName(''); setError(''); setCreated(''); }}>重置</Button>
    </div>
    <p className="doc-example-note">{created ? `已创建：${created}` : '尚未创建。'}</p>
  </Form>;
}

function FormFocusOrder() {
  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [nameError, setNameError] = useState('');
  const [summaryError, setSummaryError] = useState('');
  const [saved, setSaved] = useState(false);
  function validate() {
    const nextName = name.trim() ? '' : '请输入资源名称。';
    const nextSummary = summary.trim() ? '' : '请输入资源说明。';
    setNameError(nextName);
    setSummaryError(nextSummary);
    return { 'form-focus-name': nextName, 'form-focus-summary': nextSummary };
  }
  return <Form className="doc-example-stack" validate={validate} onValidSubmit={() => setSaved(true)}>
    <FormField id="form-focus-name" label="资源名称" required error={nameError}>
      <Input value={name} onChange={event => { setName(event.target.value); setNameError(''); }} />
    </FormField>
    <FormField id="form-focus-summary" label="资源说明" required error={summaryError}>
      <Input value={summary} onChange={event => { setSummary(event.target.value); setSummaryError(''); }} />
    </FormField>
    <div className="doc-example-row"><Button type="submit">保存</Button></div>
    <p className="doc-example-note">{saved ? '已保存。' : '两个字段都为空时提交，焦点停在 DOM 顺序中的第一个错误字段。'}</p>
  </Form>;
}

function FormEvents() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [invalidCount, setInvalidCount] = useState(0);
  const [accepted, setAccepted] = useState('');
  function validate() {
    const message = email.includes('@') ? '' : '请输入包含 @ 的邮箱。';
    setError(message);
    return { 'form-events-email': message };
  }
  return <Form className="doc-example-stack" validate={validate}
    onInvalid={errors => setInvalidCount(Object.values(errors).filter(Boolean).length)}
    onValidSubmit={() => { setAccepted(email.trim()); setInvalidCount(0); }}>
    <FormField id="form-events-email" label="联系人邮箱" error={error}>
      <Input value={email} onChange={event => { setEmail(event.target.value); setError(''); }} />
    </FormField>
    <div className="doc-example-row"><Button type="submit">提交</Button></div>
    <p className="doc-example-note">{invalidCount ? `校验未通过：${invalidCount} 项` : accepted ? `已提交：${accepted}` : 'onInvalid / onValidSubmit 由调用方接管后续处理。'}</p>
  </Form>;
}

function FormLayoutDemo() {
  const [layout, setLayout] = useState<FormLayout>('horizontal');
  const [project, setProject] = useState('RadishUI');
  const [owner, setOwner] = useState('设计系统组');
  return <div className="doc-example-stack">
    <ToggleGroup label="表单布局" size="sm" value={layout} onValueChange={next => setLayout(next as FormLayout)}
      items={[
        { value: 'horizontal', label: '水平' },
        { value: 'inline', label: '行内' },
        { value: 'vertical', label: '纵向' },
      ]} />
    <Form layout={layout} labelWidth={92} onValidSubmit={() => {}}>
      <FormField label="项目名称" required>
        <Input value={project} onChange={event => setProject(event.target.value)} />
      </FormField>
      <FormField label="负责团队">
        <Input value={owner} onChange={event => setOwner(event.target.value)} />
      </FormField>
      <div><Button type="submit" variant="secondary">筛选</Button></div>
    </Form>
  </div>;
}

interface MemberRow { id: string; name: string; role: string }

function FormListDemo() {
  const nextId = useRef(3);
  const [members, setMembers] = useState<MemberRow[]>([
    { id: 'm-1', name: '林晨', role: '设计审阅' },
    { id: 'm-2', name: '周宁', role: '前端交付' },
  ]);
  return <div className="doc-example-stack">
    <FormList
      label="协作者列表"
      items={members}
      onChange={setMembers}
      minItems={1}
      maxItems={4}
      reorderable
      addLabel="添加协作者"
      getKey={item => item.id}
      createItem={() => ({ id: `m-${nextId.current++}`, name: '', role: '' })}
      renderItem={(item, index) => (
        <div className="doc-example-row">
          <Input aria-label={`第 ${index + 1} 项姓名`} placeholder="姓名" value={item.name}
            onChange={event => setMembers(current => current.map((row, idx) => idx === index ? { ...row, name: event.target.value } : row))} />
          <Input aria-label={`第 ${index + 1} 项职责`} placeholder="职责" value={item.role}
            onChange={event => setMembers(current => current.map((row, idx) => idx === index ? { ...row, role: event.target.value } : row))} />
        </div>
      )}
    />
    <p className="doc-example-note">当前共 {members.length} 位协作者（最少 1 项，最多 4 项）</p>
  </div>;
}

function FormPropagationDemo() {
  const [mode, setMode] = useState<'editable' | 'readonly' | 'disabled'>('readonly');
  const [title, setTitle] = useState('RadishUI 发布清单');
  const [channel, setChannel] = useState('stable');
  const [date, setDate] = useState<string | null>('2026-12-31');
  const [notify, setNotify] = useState(true);
  const [note, setNote] = useState('允许单独编辑备注');

  return <div className="doc-example-stack">
    <ToggleGroup label="表单模式" value={mode}
      onValueChange={next => { if (next) setMode(next as 'editable' | 'readonly' | 'disabled'); }}
      items={[
        { value: 'editable', label: '可编辑' },
        { value: 'readonly', label: '整表只读' },
        { value: 'disabled', label: '整表禁用' },
      ]} />
    <Form disabled={mode === 'disabled'} readOnly={mode === 'readonly'} onValidSubmit={() => {}}>
      <FormField label="发布名称">
        <Input value={title} onChange={event => setTitle(event.target.value)} />
      </FormField>
      <FormField label="通道">
        <Select value={channel} onValueChange={setChannel} options={[
          { value: 'stable', label: '稳定通道' },
          { value: 'preview', label: '预览通道' },
        ]} />
      </FormField>
      <FormField label="目标日期">
        <DatePicker allowInput value={date} onValueChange={setDate} />
      </FormField>
      <div className="doc-example-row">
        <Switch checked={notify} onCheckedChange={setNotify} aria-label="同步通知团队" />
        <span className="doc-example-note">同步通知团队</span>
      </div>
      <FormField label="覆写例外（始终可编辑）">
        <Input disabled={false} readOnly={false} value={note} onChange={event => setNote(event.target.value)} />
      </FormField>
    </Form>
  </div>;
}

function IconButtonBasic() {
  return <div className="doc-example-row">
    <IconButton label="添加资源"><Plus size={16} /></IconButton>
    <IconButton label="删除资源"><Trash2 size={16} /></IconButton>
  </div>;
}

function IconButtonVariants() {
  return <div className="doc-example-row">
    <IconButton label="添加资源" variant="secondary"><Plus size={16} /></IconButton>
    <IconButton label="删除资源" variant="danger"><Trash2 size={16} /></IconButton>
  </div>;
}

function IconButtonStates() {
  return <div className="doc-example-row">
    <IconButton label="添加资源（处理中）" loading><Plus size={16} /></IconButton>
    <IconButton label="添加资源（不可用）" disabled><Plus size={16} /></IconButton>
  </div>;
}

function IconButtonToolbar() {
  return <Card tone="muted" padding="sm">
    <div className="doc-example-row">
      <IconButton label="复制资源"><Copy size={16} /></IconButton>
      <IconButton label="编辑资源" variant="secondary"><Pencil size={16} /></IconButton>
      <IconButton label="删除资源" variant="danger"><Trash2 size={16} /></IconButton>
    </div>
  </Card>;
}

export const actionsFormsExamples: Record<string, readonly PilotExample[]> = {
  button: [
    {
      id: 'variants',
      title: '操作层级',
      titleEn: 'Action hierarchy',
      description: '一个区域只保留一个主要操作；危险操作使用 danger。',
      descriptionEn: 'Keep one primary action per area; use danger for destructive actions.',
      code: `<Button>发布资源</Button>
<Button variant="soft">保存草稿</Button>
<Button variant="secondary">预览</Button>
<Button variant="outline">导出</Button>
<Button variant="ghost">取消</Button>
<Button variant="danger">删除</Button>
<Button variant="danger-soft">撤销</Button>`,
      preview: <ButtonVariants />,
    },
    {
      id: 'sizes',
      title: '尺寸',
      titleEn: 'Sizes',
      description: 'sm 用于工具栏和紧凑行，md 用于页面与表单操作，lg 用于展示型主操作。',
      descriptionEn: 'Use sm for toolbars and compact rows, md for page and form actions, and lg for prominent primary actions.',
      code: `<Button size="sm">小号操作</Button>
<Button>标准操作</Button>
<Button size="lg">展示主操作</Button>`,
      preview: <ButtonSizes />,
    },
    {
      id: 'states',
      title: '加载与禁用',
      titleEn: 'Loading and disabled states',
      description: 'loading 保留焦点并拦截重复激活；disabled 使用原生禁用语义。',
      descriptionEn: 'loading keeps focus and blocks repeated activation; disabled uses native disabled semantics.',
      code: `<Button loading>保存中</Button>
<Button disabled>不可用</Button>`,
      preview: <ButtonStates />,
    },
    {
      id: 'form-submit',
      title: '表单提交',
      titleEn: 'Form submission',
      description: '默认 type=button 不触发表单提交；提交按钮显式传 type=submit。',
      descriptionEn: 'The default type=button does not trigger form submission; submit buttons pass type=submit explicitly.',
      code: `import { useState } from 'react';

const [submitted, setSubmitted] = useState('');

<form onSubmit={event => {
  event.preventDefault();
  setSubmitted(String(new FormData(event.currentTarget).get('name') ?? ''));
}}>
  <FormField label="资源名称">
    <Input name="name" defaultValue="发布检查清单" />
  </FormField>
  <div>
    <Button type="submit">保存资源</Button>
    <Button variant="secondary" onClick={() => setSubmitted('')}>清除结果</Button>
  </div>
  <p>已提交：{submitted || '尚未提交。'}</p>
</form>`,
      preview: <ButtonFormSubmit />,
    },
    {
      id: 'as-child',
      title: '链接按钮（asChild）',
      titleEn: 'Link button (asChild)',
      description: 'asChild 将按钮样式与禁用语义交给链接子元素，保留原生导航。',
      descriptionEn: 'asChild applies button styles and disabled state to a link child while preserving native navigation.',
      code: `<Button asChild><a href="#/resources">进入资源库</a></Button>
<Button asChild variant="secondary"><a href="#/catalog">浏览组件目录</a></Button>
<Button asChild variant="ghost" disabled><a href="#/catalog">暂不可用</a></Button>`,
      preview: <ButtonAsChild />,
    },
  ],
  'form-field': [
    {
      id: 'basic',
      title: '标签与说明',
      titleEn: 'Label and hint',
      description: '标签通过 htmlFor 关联字段控件；hint 作为补充说明。',
      descriptionEn: 'The label is associated with the field control through htmlFor; hint adds supporting text.',
      code: `<FormField label="资源名称" hint="最多 60 个字符；名称不可重复。">
  <Input placeholder="例如：发布检查清单" />
</FormField>`,
      preview: <FormFieldBasic />,
    },
    {
      id: 'error',
      title: '必填与错误',
      titleEn: 'Required and error states',
      description: 'required 显示必填标记；error 优先于 hint 并以 alert 播报。',
      descriptionEn: 'required shows the required marker; error takes precedence over hint and is announced as an alert.',
      code: `<FormField label="资源名称" required error="名称不能为空。">
  <Input placeholder="请输入资源名称" />
</FormField>`,
      preview: <FormFieldError />,
    },
    {
      id: 'group',
      title: '成组字段',
      titleEn: 'Grouped fields',
      description: '多个 FormField 垂直排列；控件自动继承字段上下文。',
      descriptionEn: 'Multiple FormField instances stack vertically; controls inherit the field context automatically.',
      code: `<div>
  <FormField label="资源名称">
    <Input placeholder="例如：发布检查清单" />
  </FormField>
  <FormField label="资源说明">
    <Textarea rows={3} placeholder="一句话说明用途" />
  </FormField>
</div>`,
      preview: <FormFieldGroup />,
    },
  ],
  form: [
    {
      id: 'basic',
      title: '提交前校验',
      titleEn: 'Validation before submit',
      description: 'validate 返回以字段 id 为键的错误；校验通过才调用 onValidSubmit。',
      descriptionEn: 'validate returns errors keyed by field id; onValidSubmit is called only after validation passes.',
      code: `const [name, setName] = useState('');
const [error, setError] = useState('');

function validate() {
  const message = name.trim() ? '' : '请输入资源名称。';
  setError(message);
  return { 'form-basic-name': message };
}

<Form validate={validate} onValidSubmit={() => createResource(name)}>
  <FormField id="form-basic-name" label="资源名称" required error={error}>
    <Input value={name} onChange={event => setName(event.target.value)} />
  </FormField>
  <Button type="submit">创建资源</Button>
</Form>`,
      preview: <FormBasic />,
    },
    {
      id: 'focus-order',
      title: '首个错误字段聚焦',
      titleEn: 'First-error focus',
      description: '多个字段同时报错时，焦点移到 DOM 顺序中的第一个错误字段。',
      descriptionEn: 'When several fields fail at once, focus moves to the first invalid field in DOM order.',
      code: `function validate() {
  const nextName = name.trim() ? '' : '请输入资源名称。';
  const nextSummary = summary.trim() ? '' : '请输入资源说明。';
  setNameError(nextName);
  setSummaryError(nextSummary);
  return { 'form-focus-name': nextName, 'form-focus-summary': nextSummary };
}

<Form validate={validate} onValidSubmit={save}>
  <FormField id="form-focus-name" label="资源名称" required error={nameError}>
    <Input value={name} onChange={event => setName(event.target.value)} />
  </FormField>
  <FormField id="form-focus-summary" label="资源说明" required error={summaryError}>
    <Input value={summary} onChange={event => setSummary(event.target.value)} />
  </FormField>
  <Button type="submit">保存</Button>
</Form>`,
      preview: <FormFocusOrder />,
    },
    {
      id: 'events',
      title: '校验事件',
      titleEn: 'Validation events',
      description: 'onInvalid 收到本次错误，onValidSubmit 只在全部通过后触发。',
      descriptionEn: 'onInvalid receives the current errors, and onValidSubmit fires only when all pass.',
      code: `<Form validate={validate}
  onInvalid={errors => setInvalidCount(Object.values(errors).filter(Boolean).length)}
  onValidSubmit={() => submit(email)}>
  <FormField id="form-events-email" label="联系人邮箱" error={error}>
    <Input value={email} onChange={event => setEmail(event.target.value)} />
  </FormField>
  <Button type="submit">提交</Button>
</Form>`,
      preview: <FormEvents />,
    },
    {
      id: 'layout',
      title: '水平与行内布局',
      titleEn: 'Horizontal and inline layouts',
      description: '通过 layout 与 labelWidth 切换排列方式；水平布局在 640px 以下自动回退为纵向堆叠。',
      descriptionEn: 'Switch layout and labelWidth across vertical, horizontal, and inline modes; horizontal stacks vertically below 640px.',
      code: `<Form layout="horizontal" labelWidth={92} onValidSubmit={save}>
  <FormField label="项目名称" required>
    <Input value={project} onChange={e => setProject(e.target.value)} />
  </FormField>
  <FormField label="负责团队">
    <Input value={owner} onChange={e => setOwner(e.target.value)} />
  </FormField>
  <Button type="submit" variant="secondary">筛选</Button>
</Form>`,
      preview: <FormLayoutDemo />,
    },
    {
      id: 'form-list',
      title: '动态字段列表',
      titleEn: 'Dynamic form list',
      description: 'FormList 管理动态条目的增删与上下排序，支持最小/最大条数限制与移除后焦点保护。',
      descriptionEn: 'FormList manages dynamic row addition, removal, and reordering with min/max bounds and focus preservation.',
      code: `<FormList
  label="协作者列表"
  items={members}
  onChange={setMembers}
  minItems={1}
  maxItems={4}
  reorderable
  addLabel="添加协作者"
  getKey={item => item.id}
  createItem={() => ({ id: crypto.randomUUID(), name: '', role: '' })}
  renderItem={(item, index) => (
    <div>
      <Input aria-label={\`第 \${index + 1} 项姓名\`} value={item.name} onChange={e => updateName(index, e.target.value)} />
      <Input aria-label={\`第 \${index + 1} 项职责\`} value={item.role} onChange={e => updateRole(index, e.target.value)} />
    </div>
  )}
/>`,
      preview: <FormListDemo />,
    },
    {
      id: 'propagation',
      title: '表单级 disabled / readOnly 透传',
      titleEn: 'Form-level disabled and readOnly propagation',
      description: '在 Form 上统一设置 disabled 或 readOnly，自动透传到各类字段控件；子控件显式传入属性时优先生效。',
      descriptionEn: 'Set disabled or readOnly once on Form to propagate across field controls; explicit child props always take precedence.',
      code: `<Form readOnly={isReadOnly} disabled={isDisabled}>
  <FormField label="发布名称"><Input value={title} onChange={onTitleChange} /></FormField>
  <FormField label="通道"><Select value={channel} onValueChange={setChannel} options={channels} /></FormField>
  <FormField label="覆写例外"><Input disabled={false} readOnly={false} value={note} onChange={onNoteChange} /></FormField>
</Form>`,
      preview: <FormPropagationDemo />,
    },
  ],
  'icon-button': [
    {
      id: 'basic',
      title: '基础图标按钮',
      titleEn: 'Basic icon button',
      description: 'label 必填；图标只作视觉，名称由 label 提供。',
      descriptionEn: 'label is required; the icon is visual only, and label provides the name.',
      code: `<div>
  <IconButton label="添加资源"><Plus size={16} /></IconButton>
  <IconButton label="删除资源"><Trash2 size={16} /></IconButton>
</div>`,
      preview: <IconButtonBasic />,
    },
    {
      id: 'variants',
      title: '变体',
      titleEn: 'Variants',
      description: '默认 ghost；危险操作使用 danger。',
      descriptionEn: 'ghost by default; use danger for destructive actions.',
      code: `<div>
  <IconButton label="添加资源" variant="secondary"><Plus size={16} /></IconButton>
  <IconButton label="删除资源" variant="danger"><Trash2 size={16} /></IconButton>
</div>`,
      preview: <IconButtonVariants />,
    },
    {
      id: 'states',
      title: '加载与禁用',
      titleEn: 'Loading and disabled states',
      description: 'loading 只显示 spinner 并保留焦点；disabled 退出 Tab 顺序。',
      descriptionEn: 'loading shows only a spinner and keeps focus; disabled leaves the Tab order.',
      code: `<div>
  <IconButton label="添加资源（处理中）" loading><Plus size={16} /></IconButton>
  <IconButton label="添加资源（不可用）" disabled><Plus size={16} /></IconButton>
</div>`,
      preview: <IconButtonStates />,
    },
    {
      id: 'toolbar',
      title: '工具栏组合',
      titleEn: 'Toolbar group',
      description: '多个图标按钮组成工具栏；每个按钮的 label 独立，图标不承担可访问名称。',
      descriptionEn: 'Several icon buttons form a toolbar; each button has its own label, and the icon does not carry the accessible name.',
      code: `<Card tone="muted" padding="sm">
  <div>
    <IconButton label="复制资源"><Copy size={16} /></IconButton>
    <IconButton label="编辑资源" variant="secondary"><Pencil size={16} /></IconButton>
    <IconButton label="删除资源" variant="danger"><Trash2 size={16} /></IconButton>
  </div>
</Card>`,
      preview: <IconButtonToolbar />,
    },
  ],
};
