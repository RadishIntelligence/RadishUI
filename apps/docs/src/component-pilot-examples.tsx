import { useRef, useState, type ReactNode } from 'react';
import { Copy, FileText, ListChecks, PanelsTopLeft, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Accordion, Avatar, AvatarGroup, Badge, Breadcrumb, Button, Calendar, Card, CardBody, CardFooter, CardHeader, Cascader, Checkbox, CheckboxGroup, ColorPicker, Combobox, Command, CommandDialog, ConfigProvider, ConfirmDialog, ContextMenu, DataTable, DatePicker, DateRangePicker, DescriptionList, Dialog, Drawer, Empty, Form, FormField, FormList, HoverCard, IconButton, Image, InlineAlert, Input, InputNumber, InputOTP, Menu, MultiSelect, NavMenu, Pagination, PasswordInput, Popconfirm, Popover, Progress, RadioGroup, Rate, Result, ScrollArea, Section, Select, Separator, Skeleton, Slider, Spin, Statistic, StatusBadge, Steps, Switch, Table, TableOfContents, TableSelectCheckbox, TableSortButton, Tabs, TabsContent, TabsList, Tag, TagInput, Textarea, Theme, TimePicker, Timeline, Toast, ToggleGroup, Tooltip, Transfer, Tree, TreeSelect, Typography, Upload, enUS, toast, zhCN, type CascaderOption, type DataTableColumn, type DateRange, type DateRangePreset, type DrawerSide, type DrawerSize, type FormLayout, type MultiSelectOption, type NavMenuItem, type StepItem, type TabOption, type TableSortDirection, type TimelineItem, type TransferItem, type TreeNode, type UploadFile } from '@radishintelligence/radish-ui-react';

export interface PilotExample {
  id: string;
  /** 中文示例标题；英文切换下由 `titleEn` 替代。 */
  title: string;
  titleEn: string;
  /** 中文示例说明；英文切换下由 `descriptionEn` 替代。 */
  description: string;
  descriptionEn: string;
  code: string;
  preview: ReactNode;
}

const avatarImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%232B3F55'/%3E%3Ccircle cx='32' cy='23' r='11' fill='%23DCE6F1'/%3E%3Cpath d='M12 62c3-14 11-20 20-20s17 6 20 20' fill='%23DCE6F1'/%3E%3C/svg%3E";

const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'checklist', label: '清单' },
  { value: 'example', label: '范例' },
];

const longOptions = [
  { value: 'document', label: '文档：产品说明、规范与发布记录' },
  { value: 'checklist', label: '清单：发布前检查与验收步骤' },
  { value: 'example', label: '范例：可运行的页面与组件示例' },
  { value: 'unavailable', label: '暂不可选的归档类型', disabled: true },
];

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

function InputBasic() {
  return <FormField label="资源名称" hint="最多 60 个字符。">
    <Input placeholder="例如：发布检查清单" />
  </FormField>;
}

function InputSurface() {
  return <div className="doc-example-stack">
    <FormField label="描边表面"><Input placeholder="outline（默认）" /></FormField>
    <FormField label="填充表面"><Input surface="filled" placeholder="filled" /></FormField>
  </div>;
}

function InputStates() {
  return <div className="doc-example-stack">
    <FormField label="资源名称" required error="名称不能为空。">
      <Input placeholder="请输入资源名称" />
    </FormField>
    <FormField label="资源 ID">
      <Input readOnly value="resource-042" />
    </FormField>
  </div>;
}

function InputControlled() {
  const [name, setName] = useState('发布检查清单');
  const limit = 20;
  return <div className="doc-example-stack">
    <FormField label="资源名称" hint="最多 20 个字符。">
      <Input value={name} maxLength={limit} onChange={event => setName(event.target.value)} />
    </FormField>
    <p className="doc-example-note">当前长度：{name.length} / {limit}</p>
  </div>;
}

function TextareaBasic() {
  return <FormField label="资源说明">
    <Textarea rows={4} placeholder="一句话说明用途" />
  </FormField>;
}

function TextareaSurface() {
  return <div className="doc-example-stack">
    <FormField label="描边表面"><Textarea rows={3} placeholder="outline（默认）" /></FormField>
    <FormField label="填充表面"><Textarea rows={3} surface="filled" placeholder="filled" /></FormField>
  </div>;
}

function TextareaStates() {
  return <div className="doc-example-stack">
    <FormField label="资源说明" error="说明不能超过 500 个字符。">
      <Textarea rows={3} defaultValue="超出长度限制的说明示例。" />
    </FormField>
    <FormField label="只读说明">
      <Textarea rows={3} readOnly value="只读内容保留选择与复制。" />
    </FormField>
  </div>;
}

function TextareaControlled() {
  const [note, setNote] = useState('一段受控的多行说明。');
  const limit = 40;
  return <div className="doc-example-stack">
    <FormField label="资源说明">
      <Textarea rows={3} value={note} maxLength={limit} onChange={event => setNote(event.target.value)} />
    </FormField>
    <p className="doc-example-note">当前长度：{note.length} / {limit}</p>
  </div>;
}

function InputOTPBasic() {
  const [code, setCode] = useState('');
  return <InputOTP label="验证码" value={code} onValueChange={setCode} hint="6 位数字。" />;
}

function InputOTPError() {
  return <InputOTP label="验证码" value="123" onValueChange={() => {}} required error="验证码应为 6 位。" />;
}

function InputOTPForm() {
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState('');
  return <form className="doc-example-stack" onSubmit={event => { event.preventDefault(); setSubmitted(code); }}>
    <InputOTP label="验证码" value={code} onValueChange={setCode} name="code" onEnterPress={() => setSubmitted(code)} />
    <div className="doc-example-row"><Button type="submit">提交验证码</Button></div>
    <p className="doc-example-note">{submitted ? `已提交：${submitted}` : 'Enter 触发 onEnterPress；提交按钮走表单提交。'}</p>
  </form>;
}

function InputOTPLength() {
  const [code, setCode] = useState('');
  return <div className="doc-example-stack">
    <InputOTP label="四位验证码" length={4} value={code} onValueChange={setCode} />
    <InputOTP label="禁用验证码" length={4} value="1234" onValueChange={() => {}} disabled />
  </div>;
}

function TagInputBasic() {
  const [tags, setTags] = useState(['发布', '验收']);
  const [draft, setDraft] = useState('');
  const add = () => {
    const next = draft.trim();
    if (!next) return;
    if (!tags.includes(next)) setTags([...tags, next]);
    setDraft('');
  };
  return <FormField label="标签">
    <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft} onAdd={add} addLabel="添加" removeLabel={tag => `移除标签 ${tag}`} />
  </FormField>;
}

function TagInputDelete() {
  const [tags, setTags] = useState(['组件', '令牌']);
  const [draft, setDraft] = useState('');
  return <FormField label="标签">
    <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft} onAdd={() => {}} addLabel="添加" removeLabel={tag => `移除标签 ${tag}`} />
  </FormField>;
}

function TagInputDisabled() {
  return <FormField label="标签">
    <TagInput value={['只读示例']} onValueChange={() => {}} draft="" onDraftChange={() => {}} onAdd={() => {}} addLabel="添加" removeLabel={tag => `移除标签 ${tag}`} disabled />
  </FormField>;
}

function TagInputLimit() {
  const [tags, setTags] = useState(['发布', '验收']);
  const [draft, setDraft] = useState('');
  const limit = 3;
  const full = tags.length >= limit;
  const add = () => {
    const next = draft.trim();
    if (!next || tags.includes(next) || full) return;
    setTags([...tags, next]);
    setDraft('');
  };
  return <FormField label="标签" hint="最多 3 个。" error={full ? '已达上限，先删除一个标签再添加。' : undefined}>
    <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft} onAdd={add} addLabel="添加" removeLabel={tag => `移除标签 ${tag}`} />
  </FormField>;
}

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

function DialogBasic() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>打开对话框</Button></div>
    <Dialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后资源对当前工作区可见。"
      footer={<>
        <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
        <Button onClick={() => setOpen(false)}>发布</Button>
      </>}>
      <p>确认发布这条资源？发布后仍可撤回。</p>
    </Dialog>
  </>;
}

function DialogFocus() {
  const [open, setOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>重命名资源</Button></div>
    <Dialog open={open} onOpenChange={setOpen} title="重命名资源" initialFocusRef={nameRef}
      footer={<>
        <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
        <Button onClick={() => setOpen(false)}>保存</Button>
      </>}>
      <FormField label="资源名称"><Input ref={nameRef} defaultValue="发布检查清单" /></FormField>
    </Dialog>
  </>;
}

function DialogLoading() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>查看处理中状态</Button></div>
    <Dialog open={open} onOpenChange={setOpen} title="正在发布" closeDisabled
      footer={<Button loading>发布中</Button>}>
      <p>处理中不能使用头部关闭按钮；完成后才能关闭。</p>
    </Dialog>
  </>;
}

function DialogForm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('');
  const close = () => setOpen(false);
  return <>
    <div className="doc-example-row">
      <Button onClick={() => setOpen(true)}>编辑资源</Button>
      {saved && <p className="doc-example-note">已保存：{saved}</p>}
    </div>
    <Dialog open={open} onOpenChange={setOpen} title="编辑资源"
      footer={<>
        <Button variant="secondary" onClick={close}>取消</Button>
        <Button disabled={!name.trim()} onClick={() => { setSaved(name.trim()); close(); }}>保存</Button>
      </>}>
      <FormField label="资源名称">
        <Input value={name} onChange={event => setName(event.target.value)} placeholder="例如：发布检查清单" />
      </FormField>
    </Dialog>
  </>;
}

function DrawerBasic() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState('document');
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>打开筛选抽屉</Button></div>
    <Drawer open={open} onOpenChange={setOpen} title="筛选"
      footer={<Button onClick={() => setOpen(false)}>应用筛选</Button>}>
      <FormField label="资源类型">
        <Select value={kind} onValueChange={setKind} options={[
          { value: 'document', label: '文档' },
          { value: 'checklist', label: '清单' },
          { value: 'example', label: '范例' },
        ]} />
      </FormField>
    </Drawer>
  </>;
}

function DrawerLong() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>打开长内容抽屉</Button></div>
    <Drawer open={open} onOpenChange={setOpen} title="资源详情" footer={<Button onClick={() => setOpen(false)}>关闭</Button>}>
      <div className="doc-example-stack">
        <p>正文可滚动，footer 保持可见。</p>
        <p>这里是较长的说明内容，用于检查抽屉在窄屏与长文本下的滚动与留白。</p>
        <p>抽屉关闭后焦点回到打开它的按钮。</p>
      </div>
    </Drawer>
  </>;
}


function DrawerBottom() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>打开底部抽屉</Button></div>
    <Drawer side="bottom" open={open} onOpenChange={setOpen} title="资源详情"
      footer={<><Button variant="secondary" onClick={() => setOpen(false)}>取消</Button><Button onClick={() => setOpen(false)}>打开资源</Button></>}>
      <div className="doc-example-stack">
        <p>底部编排与侧向抽屉共用同一合同：标题、说明、正文与 footer 结构一致。</p>
        <p>正文可滚动；窄屏占满宽度，从 481px 起居中显示。</p>
      </div>
    </Drawer>
  </>;
}
function DrawerLoading() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>查看处理中抽屉</Button></div>
    <Drawer open={open} onOpenChange={setOpen} title="正在同步" closeDisabled
      footer={<Button loading>同步中</Button>}>
      <p>同步期间禁用头部关闭按钮。</p>
    </Drawer>
  </>;
}

function ConfirmDialogDanger() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>删除资源</Button></div>
    <ConfirmDialog open={open} onOpenChange={setOpen} title="删除资源" description="删除后不可恢复。"
      confirmLabel="删除" cancelLabel="取消" tone="danger" onConfirm={() => setOpen(false)}>
      <p>“发布检查清单”将被永久删除。</p>
    </ConfirmDialog>
  </>;
}

function ConfirmDialogDefault() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>发布资源</Button></div>
    <ConfirmDialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后对当前工作区可见。"
      confirmLabel="发布" cancelLabel="取消" onConfirm={() => setOpen(false)}>
      <p>确认发布这条资源？</p>
    </ConfirmDialog>
  </>;
}

function ConfirmDialogLoading() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>查看加载状态</Button></div>
    <ConfirmDialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后对当前工作区可见。"
      confirmLabel="发布" cancelLabel="取消" loading={loading}
      onConfirm={() => { setLoading(true); window.setTimeout(() => { setLoading(false); setOpen(false); }, 1200); }}>
      <p>加载期间不能关闭或取消。</p>
    </ConfirmDialog>
  </>;
}

function MenuBasic() {
  return <div className="doc-example-row"><Menu trigger={<Button variant="secondary">更多操作</Button>} items={[
    { id: 'edit', label: '编辑', onSelect: () => {} },
    { id: 'duplicate', label: '复制', onSelect: () => {} },
    { id: 'delete', label: '删除', danger: true, separatorBefore: true, onSelect: () => {} },
  ]} /></div>;
}

function MenuGrouped() {
  return <div className="doc-example-row"><Menu trigger={<Button variant="secondary">归档操作</Button>} label="资源" items={[
    { id: 'open', label: '打开', onSelect: () => {} },
    { id: 'download', label: '下载', disabled: true },
    { id: 'archive', label: '归档', separatorBefore: true, onSelect: () => {} },
  ]} /></div>;
}

function MenuLinks() {
  return <div className="doc-example-row"><Menu trigger={<Button variant="secondary">前往</Button>} items={[
    { id: 'catalog', label: '组件目录', href: '#/catalog' },
    { id: 'button', label: 'Button 文档', href: '#/components/button' },
  ]} /></div>;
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

function InlineAlertTones() {
  return <div className="doc-example-stack">
    <InlineAlert tone="info">资源会在保存后同步。</InlineAlert>
    <InlineAlert tone="success">发布成功。</InlineAlert>
    <InlineAlert tone="warning">有 2 个标签待确认。</InlineAlert>
    <InlineAlert tone="danger">保存失败，请重试。</InlineAlert>
  </div>;
}

function InlineAlertTitle() {
  return <InlineAlert tone="warning" title="待处理">有 2 个标签待确认，确认后才能发布。</InlineAlert>;
}

function InlineAlertLong() {
  return <InlineAlert tone="danger" title="同步失败">
    <p>服务器暂时不可用，本地草稿已保留。恢复网络后重试，或稍后再打开此页。</p>
  </InlineAlert>;
}

function InlineAlertAction() {
  const [message, setMessage] = useState('');
  return <div className="doc-example-stack">
    <InlineAlert tone="warning" title="待处理">
      有 2 个标签待确认，确认后才能发布。
      <div className="doc-example-row" style={{ marginTop: 8 }}>
        <Button size="sm" variant="secondary" onClick={() => setMessage('已打开标签确认。')}>确认标签</Button>
        <Button size="sm" variant="ghost" onClick={() => setMessage('已稍后处理。')}>稍后处理</Button>
      </div>
    </InlineAlert>
    <p className="doc-example-note">{message || '提示内可放操作入口，但错误文案本身仍需保留在页面。'}</p>
  </div>;
}

function SkeletonBasic() {
  return <div className="doc-example-stack">
    <Skeleton width={240} height={16} />
    <Skeleton width="60%" height={12} />
  </div>;
}

function SkeletonText() {
  return <div className="doc-example-stack">
    <Skeleton width="100%" height={14} />
    <Skeleton width="80%" height={14} />
    <Skeleton width="60%" height={14} />
  </div>;
}

function SkeletonCard() {
  return <div className="doc-example-row" style={{ alignItems: 'stretch' }}>
    <Skeleton width={40} height={40} />
    <div className="doc-example-stack" style={{ flex: 1 }}>
      <Skeleton width="70%" height={14} />
      <Skeleton width="40%" height={14} />
    </div>
  </div>;
}

function ToastQueueDemo() {
  return <div className="doc-example-row">
    <Button onClick={() => toast.success('配置已保存')}>成功通知</Button>
    <Button variant="secondary" onClick={() => toast.info('已同步工作区索引')}>信息提示</Button>
    <Button variant="secondary" onClick={() => toast.warning('本地存储空间接近上限')}>警告提示</Button>
    <Button variant="danger-soft" onClick={() => toast.error('保存失败，请检查网络连接')}>错误通知</Button>
  </div>;
}

function ToastActionDemo() {
  const [restored, setRestored] = useState(0);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button variant="secondary" onClick={() => toast({
        id: 'archive-doc',
        title: '已归档「发布检查清单」',
        description: '可在回收区恢复或立即撤销。',
        tone: 'info',
        action: { label: '撤销', onClick: () => setRestored(value => value + 1) },
      })}>归档资源</Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>清空通知</Button>
    </div>
    {restored > 0 && <span className="doc-example-note">已撤销归档（{restored} 次）</span>}
  </div>;
}

function ToastBasic() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="doc-example-row"><Button onClick={() => setOpen(true)}>显示通知</Button></div>
    <Toast open={open} onOpenChange={setOpen} message="资源已保存" />
  </>;
}

function ToastRefresh() {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  return <>
    <div className="doc-example-row"><Button variant="secondary" onClick={() => { setCount(value => value + 1); setOpen(true); }}>复制链接（第 {count} 次）</Button></div>
    <Toast open={open} onOpenChange={setOpen} triggerKey={count} offsetTop={64} message={`已复制分享链接（第 ${count} 次）`} />
  </>;
}

function PopoverBasic() {
  return <div className="doc-example-row">
    <Popover
      arrow
      ariaLabel="工作区状态"
      trigger={<Button variant="secondary">查看状态</Button>}>
      <div className="doc-example-stack">
        <strong>工作区已就绪</strong>
        <span className="doc-example-note">所有本地变更仅保存在当前浏览器。</span>
      </div>
    </Popover>
  </div>;
}

function PopoverPlacement() {
  return <div className="doc-example-row">
    <Popover side="top" align="start" arrow ariaLabel="上方提示" trigger={<Button variant="secondary">上方展开</Button>}>
      <span className="doc-example-note">优先向上弹出，空间不足时自动翻转。</span>
    </Popover>
    <Popover side="right" align="center" arrow ariaLabel="右侧提示" trigger={<Button variant="secondary">右侧展开</Button>}>
      <span className="doc-example-note">从触发器右侧展开并保留 12px 碰撞留白。</span>
    </Popover>
  </div>;
}

function PopoverControlled() {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('v26.12.1 验收备注');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Popover open={open} onOpenChange={setOpen} align="start" ariaLabel="快速备注"
        trigger={<Button>编辑备注</Button>}>
        <div className="doc-example-stack">
          <FormField label="备注内容">
            <Input value={note} onChange={event => setNote(event.target.value)} />
          </FormField>
          <div className="doc-example-row">
            <Button size="sm" onClick={() => setOpen(false)}>完成</Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>取消</Button>
          </div>
        </div>
      </Popover>
    </div>
    <span className="doc-example-note">当前备注：{note}</span>
  </div>;
}

function BreadcrumbBasic() {
  return <Breadcrumb items={[
    { label: '工作区', href: '#/overview' },
    { label: '组件目录', href: '#/catalog' },
    { label: 'Breadcrumb' },
  ]} />;
}

function BreadcrumbSeparator() {
  return <Breadcrumb separator="/" label="文档路径" items={[
    { label: '设计基础', href: '#/foundations' },
    { label: '组件规范', href: '#/catalog' },
    { label: '导航模式' },
  ]} />;
}

function BreadcrumbInteractive() {
  const [trail, setTrail] = useState(['资源库', '设计规范', '2026-12 评审']);
  return <div className="doc-example-stack">
    <Breadcrumb label="交互路径" items={trail.map((label, index) => ({
      label,
      onClick: index < trail.length - 1 ? () => setTrail(trail.slice(0, index + 1)) : undefined,
    }))} />
    {trail.length < 3 && <div><Button size="sm" variant="secondary" onClick={() => setTrail(['资源库', '设计规范', '2026-12 评审'])}>恢复完整路径</Button></div>}
  </div>;
}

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

function ProgressBasic() {
  const [value, setValue] = useState(64);
  return <div className="doc-example-stack">
    <Progress value={value} label="同步进度" />
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setValue(v => Math.max(0, v - 15))}>-15%</Button>
      <Button size="sm" variant="secondary" onClick={() => setValue(v => Math.min(100, v + 15))}>+15%</Button>
      <span className="doc-example-note">{value}%</span>
    </div>
  </div>;
}

function ProgressTones() {
  return <div className="doc-example-stack">
    <Progress value={80} tone="accent" size="sm" label="默认进度" />
    <Progress value={100} tone="success" size="md" label="已完成" />
    <Progress value={68} tone="warning" size="md" label="容量预警" />
    <Progress value={92} tone="danger" size="lg" label="配额告警" />
    <Progress value={45} tone="info" size="md" label="信息同步" />
  </div>;
}

function ProgressIndeterminate() {
  return <div className="doc-example-stack">
    <Progress value={null} label="正在校验资源索引" />
    <span className="doc-example-note">传 value=&#123;null&#125; 进入不定态加载；减少动效下保持静态指示。</span>
  </div>;
}

const sampleCommands = [
  { id: 'new-doc', group: '常用操作', label: '新建文档', shortcut: 'N', keywords: ['create', 'document'], icon: <FileText size={16} /> },
  { id: 'copy-link', group: '常用操作', label: '复制当前链接', shortcut: '⌘C', keywords: ['share', 'url'], icon: <Copy size={16} /> },
  { id: 'open-review', group: '导航', label: '打开发布检查清单', keywords: ['checklist', 'release'], icon: <ListChecks size={16} /> },
  { id: 'locked-action', group: '导航', label: '归档工作区（不可用）', disabled: true, icon: <Trash2 size={16} /> },
];

function CommandInline() {
  const [last, setLast] = useState('');
  return <div className="doc-example-stack">
    <Command items={sampleCommands} onSelect={item => setLast(item.label)} />
    {last && <span className="doc-example-note">最近执行：{last}</span>}
  </div>;
}

function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState('');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button variant="secondary" onClick={() => setOpen(true)}><Search size={15} />打开命令面板</Button>
      {last && <span className="doc-example-note">已选择：{last}</span>}
    </div>
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      enableShortcut={false}
      title="演示命令面板"
      items={sampleCommands}
      onSelect={item => setLast(item.label)}
    />
  </div>;
}

function CommandControlled() {
  const [query, setQuery] = useState('文档');
  return <div className="doc-example-stack">
    <Command items={sampleCommands} query={query} onQueryChange={setQuery} emptyText="没有找到相关命令" />
    <div className="doc-example-row">
      <Button size="sm" variant="ghost" onClick={() => setQuery('')}>重置筛选</Button>
      <Button size="sm" variant="ghost" onClick={() => setQuery('不存在')}>测试空态</Button>
    </div>
  </div>;
}

function InputAffixes() {
  const [query, setQuery] = useState('RadishUI');
  const [domain, setDomain] = useState('ui');
  return <div className="doc-example-stack">
    <FormField label="站内关键词">
      <Input prefix={<Search size={15} />} clearable clearLabel="清除关键词" value={query} onChange={event => setQuery(event.target.value)} onClear={() => setQuery('')} placeholder="输入关键词" />
    </FormField>
    <FormField label="子域名">
      <Input prefix="https://" suffix=".radishx.com" value={domain} onChange={event => setDomain(event.target.value)} />
    </FormField>
  </div>;
}

function InputPasswordDemo() {
  const [secret, setSecret] = useState('Radish@2026');
  const [visible, setVisible] = useState(false);
  return <div className="doc-example-stack">
    <FormField label="访问密钥">
      <Input.Password clearable value={secret} onChange={event => setSecret(event.target.value)} onClear={() => setSecret('')} placeholder="请输入访问密钥" />
    </FormField>
    <FormField label="受控显隐">
      <PasswordInput visible={visible} onVisibleChange={setVisible} defaultValue="token-94bfcb5" />
    </FormField>
    <p className="doc-example-note">受控密码当前状态：{visible ? '明文可见' : '密文隐藏'}</p>
  </div>;
}

function InputShowCountDemo() {
  const [title, setTitle] = useState('RadishUI 表单增强');
  const [slug, setSlug] = useState('phase-2a');
  return <div className="doc-example-stack">
    <FormField label="文档标题">
      <Input value={title} maxLength={24} showCount clearable onChange={event => setTitle(event.target.value)} onClear={() => setTitle('')} />
    </FormField>
    <FormField label="自定义计数">
      <Input value={slug} maxLength={16} showCount={{ formatter: ({ count, maxLength }) => `剩 ${(maxLength ?? 0) - count} 字` }}
        onChange={event => setSlug(event.target.value)} />
    </FormField>
  </div>;
}

function TextareaShowCountDemo() {
  const [summary, setSummary] = useState('内置字数统计在底行右对齐显示，不遮挡原生垂直 resize。');
  return <FormField label="变更摘要">
    <Textarea rows={3} value={summary} maxLength={120} showCount onChange={event => setSummary(event.target.value)} />
  </FormField>;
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

const sortableRows = [
  { id: 'r1', name: '设计令牌契约', count: 43, status: '已就绪' },
  { id: 'r2', name: '交互回归套件', count: 44, status: '已就绪' },
  { id: 'r3', name: '跨端复验记录', count: 12, status: '待补跑' },
] as const;

function TableSortSelect() {
  const [sort, setSort] = useState<TableSortDirection>('none');
  const [selected, setSelected] = useState<string[]>(['r1']);
  const [density, setDensity] = useState<'compact' | 'standard'>('compact');

  const rows = [...sortableRows].sort((a, b) => {
    if (sort === 'asc') return a.count - b.count;
    if (sort === 'desc') return b.count - a.count;
    return 0;
  });
  const allSelected = selected.length === rows.length;
  const headerChecked: boolean | 'indeterminate' = allSelected ? true : selected.length > 0 ? 'indeterminate' : false;
  const nextSort = (): TableSortDirection => (sort === 'none' ? 'asc' : sort === 'asc' ? 'desc' : 'none');

  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <ToggleGroup label="表格密度" size="sm" value={density} onValueChange={value => setDensity(value as 'compact' | 'standard')}
        items={[{ value: 'compact', label: '紧凑' }, { value: 'standard', label: '标准' }]} />
      <span className="doc-example-note">已选 {selected.length} / {rows.length} 项</span>
    </div>
    <Table label="可排序多选表格" density={density} stickyHeader={false}>
      <thead>
        <tr>
          <th scope="col" style={{ width: 44 }}>
            <TableSelectCheckbox checked={headerChecked} label="全选行" onCheckedChange={checked => setSelected(checked ? rows.map(r => r.id) : [])} />
          </th>
          <th scope="col">模块</th>
          <th scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
            <TableSortButton direction={sort} onSort={() => setSort(nextSort())}>条目数</TableSortButton>
          </th>
          <th scope="col">状态</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(row => {
          const isSelected = selected.includes(row.id);
          return <tr key={row.id} data-selected={isSelected ? '' : undefined}>
            <td>
              <TableSelectCheckbox checked={isSelected} label={`选择 ${row.name}`}
                onCheckedChange={checked => setSelected(prev => checked ? [...prev, row.id] : prev.filter(id => id !== row.id))} />
            </td>
            <td>{row.name}</td>
            <td>{row.count}</td>
            <td><StatusBadge tone={row.status === '已就绪' ? 'success' : 'warning'}>{row.status}</StatusBadge></td>
          </tr>;
        })}
      </tbody>
    </Table>
  </div>;
}

function AvatarGroupDemo() {
  return <div className="doc-example-row">
    <AvatarGroup max={3} size="md">
      <Avatar name="林杏" />
      <Avatar name="陈舟" />
      <Avatar name="苏禾" />
      <Avatar name="周序" />
      <Avatar name="许宁" />
    </AvatarGroup>
    <AvatarGroup max={2} size="sm" shape="square">
      <Avatar name="Design" fallback="D" />
      <Avatar name="React" fallback="R" />
      <Avatar name="Tokens" fallback="T" />
    </AvatarGroup>
  </div>;
}

function BadgeBasic() {
  return <div className="doc-example-row">
    <Badge count={5}><Button variant="secondary" size="sm">未读消息</Button></Badge>
    <Badge count={128} overflowCount={99}><Button variant="secondary" size="sm">通知中心</Button></Badge>
    <Badge dot tone="accent"><Avatar name="林杏" /></Badge>
  </div>;
}

function BadgeTones() {
  return <div className="doc-example-row">
    <Badge count={3} tone="danger" />
    <Badge count={12} tone="accent" />
    <Badge count={8} tone="info" />
    <Badge count={99} tone="success" />
    <Badge count={2} tone="warning" />
    <Badge count={0} showZero tone="neutral" />
  </div>;
}

function BadgeStatus() {
  return <div className="doc-example-row">
    <Badge tone="success" text="运行中" />
    <Badge tone="warning" text="同步延迟" />
    <Badge tone="danger" text="连接异常" />
    <Badge tone="neutral" text="已归档" />
  </div>;
}

function PopconfirmBasic() {
  const [status, setStatus] = useState('待操作');
  return <div className="doc-example-row">
    <Popconfirm
      title="确认移除该草稿？"
      description="移除后仅影响当前本地浏览器缓存。"
      tone="danger"
      confirmLabel="移除"
      onConfirm={() => setStatus('已移除')}
      onCancel={() => setStatus('已取消')}
      trigger={<Button variant="danger-soft" size="sm">移除草稿</Button>}
    />
    <span className="doc-example-note">状态：{status}</span>
  </div>;
}

function PopconfirmAsync() {
  const [done, setDone] = useState(0);
  return <div className="doc-example-row">
    <Popconfirm
      title="发布到预览通道？"
      tone="info"
      confirmLabel="立即发布"
      onConfirm={() => new Promise(resolve => window.setTimeout(() => { setDone(v => v + 1); resolve(undefined); }, 350))}
      trigger={<Button size="sm" variant="secondary">异步发布</Button>}
    />
    {done > 0 && <span className="doc-example-note">已发布 {done} 次</span>}
  </div>;
}

function PopconfirmPlacement() {
  return <div className="doc-example-row">
    <Popconfirm side="bottom" align="start" title="重置当前筛选条件？" trigger={<Button size="sm" variant="secondary">下方确认</Button>} />
    <Popconfirm side="right" title="重新生成索引？" trigger={<Button size="sm" variant="secondary">右侧确认</Button>} />
  </div>;
}

function ContextMenuBasic() {
  const [action, setAction] = useState('右键点击卡片打开菜单');
  return <ContextMenu
    label="资源操作"
    items={[
      { id: 'copy', label: '复制链接', icon: <Copy size={15} />, onSelect: () => setAction('已复制链接') },
      { id: 'edit', label: '编辑属性', icon: <Pencil size={15} />, onSelect: () => setAction('已进入编辑') },
      { id: 'delete', label: '删除项目', icon: <Trash2 size={15} />, danger: true, separatorBefore: true, onSelect: () => setAction('已触发删除') },
    ]}>
    <Card tone="muted" padding="md">
      <div className="doc-example-stack">
        <strong>右键交互区</strong>
        <span className="doc-example-note">{action}</span>
      </div>
    </Card>
  </ContextMenu>;
}

function ContextMenuLinks() {
  return <ContextMenu
    items={[
      { id: 'catalog', label: '前往组件目录', href: '#/catalog' },
      { id: 'foundations', label: '前往视觉基础', href: '#/foundations' },
      { id: 'locked', label: '只读项（不可用）', disabled: true, separatorBefore: true },
    ]}>
    <Card tone="surface" padding="sm">
      <span className="doc-example-note">在此区域右键体验链接项与禁用项跳过</span>
    </Card>
  </ContextMenu>;
}

function ContextMenuDisabled() {
  return <ContextMenu disabled items={[{ id: 'noop', label: '不会显示' }]}>
    <Card tone="muted" padding="sm"><span className="doc-example-note">已禁用右键菜单（保持浏览器默认行为）</span></Card>
  </ContextMenu>;
}

function HoverCardBasic() {
  return <div className="doc-example-row">
    <HoverCard openDelay={150} trigger={<a className="text-link" href="#/components/hover-card">@radish-ui/react</a>}>
      <div className="doc-example-stack">
        <div className="doc-example-row">
          <Avatar name="RadishUI" fallback="R" size="sm" />
          <strong>RadishUI React</strong>
          <StatusBadge tone="accent">v26.12.1</StatusBadge>
        </div>
        <span className="doc-example-note">零外部图标强依赖、完整键盘导航与主题预设体系。</span>
      </div>
    </HoverCard>
  </div>;
}

function HoverCardPlacement() {
  return <div className="doc-example-row">
    <HoverCard side="top" align="start" openDelay={150} trigger={<Button variant="ghost" size="sm">上方预览</Button>}>
      <span className="doc-example-note">优先在触发器上方展开并保留碰撞避让。</span>
    </HoverCard>
    <HoverCard side="right" openDelay={150} trigger={<Button variant="ghost" size="sm">右侧预览</Button>}>
      <span className="doc-example-note">从触发器右侧滑入展示补充说明。</span>
    </HoverCard>
  </div>;
}

function HoverCardDelay() {
  return <div className="doc-example-row">
    <HoverCard openDelay={500} closeDelay={250} arrow={false} trigger={<Button variant="secondary" size="sm">500ms 延迟触发</Button>}>
      <span className="doc-example-note">提高 openDelay 可避免鼠标快速掠过时的误触发。</span>
    </HoverCard>
  </div>;
}

function SpinBasic() {
  return <div className="doc-example-row">
    <Spin size="sm" />
    <Spin size="md" />
    <Spin size="lg" tip="加载中…" />
  </div>;
}

function SpinContainer() {
  const [loading, setLoading] = useState(true);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '停止加载' : '开始加载'}</Button>
    </div>
    <Spin spinning={loading} tip="正在同步令牌…">
      <Card padding="md">
        <DescriptionList items={[
          { label: '当前版本', value: 'v26.12.1' },
          { label: '组件状态', value: '实时校验中' },
        ]} />
      </Card>
    </Spin>
  </div>;
}

function SpinDelay() {
  const [loading, setLoading] = useState(false);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '关闭加载' : '延迟 300ms 显示'}</Button>
    </div>
    <Spin spinning={loading} delay={300} tip="等待响应…">
      <Card tone="muted" padding="sm"><span className="doc-example-note">短于 300ms 的请求不会触发遮罩闪烁。</span></Card>
    </Spin>
  </div>;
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

function CalendarBasic() {
  const [date, setDate] = useState<string>('2026-12-23');
  return <div className="doc-example-stack">
    <Calendar value={date} onValueChange={setDate} label="发布日历" />
    <p className="doc-example-note">已选日期：{date}</p>
  </div>;
}

function CalendarDisabled() {
  const [date, setDate] = useState<string>('2026-12-16');
  return <Calendar
    value={date}
    onValueChange={setDate}
    minDate="2026-12-10"
    maxDate="2026-12-28"
    disabledDate={iso => {
      const day = new Date(`${iso}T00:00:00`).getDay();
      return day === 0 || day === 6;
    }}
    label="工作日历"
  />;
}

function CalendarLocale() {
  const [date, setDate] = useState<string>('2026-12-23');
  return <ConfigProvider locale={enUS}>
    <Calendar value={date} onValueChange={setDate} weekStartsOn={0} label="English calendar" />
  </ConfigProvider>;
}

function DatePickerBasic() {
  const [date, setDate] = useState<string | null>('2026-12-23');
  return <div className="doc-example-stack">
    <FormField label="计划发布日">
      <DatePicker value={date} onValueChange={setDate} />
    </FormField>
    <p className="doc-example-note">已选值：{date ?? '未选择'}</p>
  </div>;
}

function DatePickerFormatted() {
  const [date, setDate] = useState<string | null>('2026-12-23');
  return <FormField label="本地化长日期与范围限制">
    <DatePicker
      value={date}
      onValueChange={setDate}
      minDate="2026-12-01"
      maxDate="2026-12-31"
      formatDate={(iso, code) => new Intl.DateTimeFormat(code, { year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(`${iso}T00:00:00`))}
    />
  </FormField>;
}

function DatePickerStates() {
  return <div className="doc-example-stack">
    <FormField label="填充表面">
      <DatePicker surface="filled" defaultValue="2026-12-25" />
    </FormField>
    <FormField label="禁用状态">
      <DatePicker disabled defaultValue="2026-12-23" />
    </FormField>
  </div>;
}

const rangePresets: readonly DateRangePreset[] = [
  { label: '近 7 天', value: ['2026-12-17', '2026-12-23'] },
  { label: '本月下旬', value: ['2026-12-21', '2026-12-31'] },
  { label: '整个 12 月', value: ['2026-12-01', '2026-12-31'] },
];

function DateRangePickerBasic() {
  const [range, setRange] = useState<DateRange | null>(['2026-12-18', '2026-12-25']);
  return <div className="doc-example-stack">
    <FormField label="统计周期">
      <DateRangePicker value={range} onValueChange={setRange} />
    </FormField>
    <p className="doc-example-note">已选区间：{range ? `${range[0]} 至 ${range[1]}` : '未选择'}</p>
  </div>;
}

function DateRangePickerPresets() {
  const [range, setRange] = useState<DateRange | null>(['2026-12-17', '2026-12-23']);
  return <FormField label="带快捷预设的周期">
    <DateRangePicker value={range} onValueChange={setRange} presets={rangePresets} />
  </FormField>;
}

function DateRangePickerBounds() {
  const [range, setRange] = useState<DateRange | null>(null);
  return <FormField label="限定 12 月内可选">
    <DateRangePicker surface="filled" value={range} onValueChange={setRange} minDate="2026-12-01" maxDate="2026-12-31" />
  </FormField>;
}

function TimePickerBasic() {
  const [time, setTime] = useState<string | null>('09:30');
  return <div className="doc-example-stack">
    <FormField label="每日构建时间">
      <TimePicker value={time} onValueChange={setTime} />
    </FormField>
    <p className="doc-example-note">当前时间：{time ?? '未选择'}</p>
  </div>;
}

function TimePickerSeconds() {
  const [time, setTime] = useState<string | null>('14:15:30');
  return <FormField label="精确到秒（步长 5 分钟 / 15 秒）">
    <TimePicker value={time} onValueChange={setTime} showSeconds minuteStep={5} secondStep={15} />
  </FormField>;
}

function TimePickerStates() {
  return <div className="doc-example-stack">
    <FormField label="填充表面（15 分钟步进）">
      <TimePicker surface="filled" minuteStep={15} defaultValue="10:00" />
    </FormField>
    <FormField label="禁用状态">
      <TimePicker disabled defaultValue="18:00" />
    </FormField>
  </div>;
}

const repoTreeNodes: readonly TreeNode[] = [
  {
    key: 'packages',
    label: 'packages',
    children: [
      {
        key: 'react',
        label: 'react',
        children: [
          { key: 'tree', label: 'Tree.tsx' },
          { key: 'data-table', label: 'DataTable.tsx' },
          { key: 'transfer', label: 'Transfer.tsx' },
        ],
      },
      {
        key: 'tokens',
        label: 'tokens',
        children: [
          { key: 'tokens-json', label: 'tokens.json' },
          { key: 'legacy-css', label: 'legacy.css（只读）', disabled: true },
        ],
      },
    ],
  },
  {
    key: 'docs',
    label: 'docs',
    children: [
      { key: 'roadmap', label: 'roadmap.md' },
      { key: 'current', label: 'current.md' },
    ],
  },
];

function TreeBasic() {
  const [selected, setSelected] = useState<string[]>(['data-table']);
  return <div className="doc-example-stack">
    <Tree nodes={repoTreeNodes} defaultExpandAll selectedKeys={selected} onSelectedKeysChange={setSelected} label="仓库目录树" />
    <p className="doc-example-note">当前选中：{selected.join(', ') || '无'}</p>
  </div>;
}

function TreeCheckable() {
  const [checked, setChecked] = useState<string[]>(['tree', 'roadmap']);
  const [half, setHalf] = useState<string[]>(['packages', 'react', 'docs']);
  return <div className="doc-example-stack">
    <Tree
      nodes={repoTreeNodes}
      defaultExpandAll
      checkable
      checkedKeys={checked}
      onCheckedKeysChange={(next, halfNext) => { setChecked(next); setHalf(halfNext); }}
      label="模块权限树"
    />
    <p className="doc-example-note">已勾 {checked.length} 项 · 半选父节点 {half.length} 个</p>
  </div>;
}

function TreeSearchable() {
  return <Tree nodes={repoTreeNodes} defaultExpandAll searchable label="可搜索目录树" />;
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

interface PackageRow {
  id: string;
  name: string;
  layer: '核心' | '数据' | '日期';
  count: number;
  status: '稳定' | '预览';
  note: string;
  children?: PackageRow[];
}

const packageRows: readonly PackageRow[] = [
  { id: 'r1', name: 'Button / Form', layer: '核心', count: 14, status: '稳定', note: '覆盖按钮、输入框、表单校验与动态列表。' },
  { id: 'r2', name: 'Calendar / Picker', layer: '日期', count: 4, status: '预览', note: '纯原生 Intl 零外部日期库依赖实现。' },
  { id: 'r3', name: 'DataTable / Tree', layer: '数据', count: 4, status: '预览', note: '支持声明式排序、筛选、固定列与树形子行。' },
  { id: 'r4', name: 'Overlay / Dialog', layer: '核心', count: 8, status: '稳定', note: '基于 Radix 无障碍原语与对称进出场动效。' },
];

const treeTableRows: readonly PackageRow[] = [
  {
    id: 'g-1', name: '表单与输入体系', layer: '核心', count: 18, status: '稳定', note: '涵盖基础输入与复合选择器。',
    children: [
      { id: 'g-1-1', name: 'Input / PasswordInput', layer: '核心', count: 2, status: '稳定', note: '前后缀、一键清除与字数统计。' },
      { id: 'g-1-2', name: 'MultiSelect / Cascader', layer: '核心', count: 2, status: '预览', note: '分组多选与多级联选。' },
    ],
  },
  {
    id: 'g-2', name: '数据展示引擎', layer: '数据', count: 6, status: '预览', note: '企业级树形与表格组件。',
    children: [
      { id: 'g-2-1', name: 'Tree / TreeSelect', layer: '数据', count: 2, status: '预览', note: '级联半选与搜索高亮。' },
    ],
  },
];

const packageColumns: readonly DataTableColumn<PackageRow>[] = [
  { key: 'name', title: '模块名称', dataIndex: 'name', fixed: 'left', width: 170 },
  {
    key: 'layer',
    title: '层级',
    dataIndex: 'layer',
    filters: [
      { label: '核心', value: '核心' },
      { label: '数据', value: '数据' },
      { label: '日期', value: '日期' },
    ],
  },
  { key: 'count', title: '组件数', dataIndex: 'count', align: 'right', sortable: true },
  {
    key: 'status',
    title: '状态',
    dataIndex: 'status',
    render: value => <StatusBadge tone={value === '稳定' ? 'success' : 'info'}>{String(value)}</StatusBadge>,
    fixed: 'right',
    width: 104,
  },
];

function DataTableEngineDemo() {
  const [selected, setSelected] = useState<string[]>(['r1']);
  return <div className="doc-example-stack">
    <DataTable
      label="组件模块数据表"
      rowKey="id"
      data={packageRows}
      columns={packageColumns}
      scrollX={540}
      rowSelection={{ selectedRowKeys: selected, onChange: keys => setSelected(keys) }}
    />
    <p className="doc-example-note">已选 {selected.length} / {packageRows.length} 行</p>
  </div>;
}

function DataTableExpandTreeDemo() {
  return <div className="doc-example-stack">
    <DataTable
      label="可展开与树形数据表"
      rowKey="id"
      data={treeTableRows}
      density="compact"
      columns={[
        { key: 'name', title: '能力分组', dataIndex: 'name' },
        { key: 'count', title: '数量', dataIndex: 'count', align: 'right', sortable: true },
        { key: 'status', title: '阶段', dataIndex: 'status' },
      ]}
      expandable={{
        defaultExpandedRowKeys: ['g-1'],
        expandedRowRender: row => <span>说明：{row.note}</span>,
      }}
    />
  </div>;
}

function DataTableStatesDemo() {
  const [loading, setLoading] = useState(false);
  const [empty, setEmpty] = useState(true);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '停止加载' : '切换加载态'}</Button>
      <Button size="sm" variant="secondary" onClick={() => setEmpty(v => !v)}>{empty ? '填充数据' : '清空数据'}</Button>
    </div>
    <DataTable
      label="状态演示表格"
      rowKey="id"
      loading={loading}
      data={empty ? [] : packageRows.slice(0, 2)}
      columns={packageColumns.slice(0, 3)}
      emptyText="当前筛选条件下暂无模块记录"
    />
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

const sampleGallerySvg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230F766E'/%3E%3Cstop offset='100%25' stop-color='%2316A34A'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='640' height='360' fill='url(%23g)'/%3E%3Ccircle cx='500' cy='96' r='68' fill='rgba(255,255,255,0.16)'/%3E%3Crect x='48' y='210' width='240' height='24' rx='12' fill='rgba(255,255,255,0.88)'/%3E%3Crect x='48' y='250' width='168' height='14' rx='7' fill='rgba(255,255,255,0.55)'/%3E%3C/svg%3E";

function ProgressCircleDashboard() {
  const [val, setVal] = useState(76);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Progress type="circle" value={val} label="构建完成度" />
      <Progress type="circle" value={100} tone="success" label="验收通过" format={() => '完成'} />
      <Progress type="dashboard" value={val} tone="info" diameter={108} label="系统健康度" />
    </div>
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" onClick={() => setVal(v => Math.max(0, v - 15))}>-15%</Button>
      <Button size="sm" variant="secondary" onClick={() => setVal(v => Math.min(100, v + 15))}>+15%</Button>
    </div>
  </div>;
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

function DrawerFourSidesDemo() {
  const [side, setSide] = useState<DrawerSide>('left');
  const [size, setSize] = useState<DrawerSize>('md');
  const [open, setOpen] = useState(false);
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <ToggleGroup label="抽屉方位" size="sm" value={side} onValueChange={v => setSide(v as DrawerSide)}
        items={[
          { value: 'left', label: '左' },
          { value: 'right', label: '右' },
          { value: 'top', label: '顶' },
          { value: 'bottom', label: '底' },
        ]} />
      <ToggleGroup label="抽屉尺寸" size="sm" value={size} onValueChange={v => setSize(v as DrawerSize)}
        items={[{ value: 'sm', label: 'sm' }, { value: 'md', label: 'md' }, { value: 'lg', label: 'lg' }]} />
    </div>
    <div><Button variant="secondary" onClick={() => setOpen(true)}>打开 {side} ({size}) 抽屉</Button></div>
    <Drawer open={open} onOpenChange={setOpen} side={side} size={size} title={`抽屉方位：${side} · 尺寸 ${size}`}
      footer={<Button onClick={() => setOpen(false)}>关闭</Button>}>
      <p className="doc-example-note">四方位与三档尺寸均共享同一无障碍焦点约束与 Escape 无滚动回焦合同。</p>
    </Drawer>
  </div>;
}

const releaseSteps: readonly StepItem[] = [
  { title: '设计契约', description: '确认 Token 与交互边界' },
  { title: '组件实现', description: '零依赖编写与双端样式' },
  { title: '回归验收', description: 'Playwright 与明暗实图' },
  { title: '本地收口', description: '同步文档与本周开发记录' },
];

function StepsBasic() {
  const [current, setCurrent] = useState(1);
  return <div className="doc-example-stack">
    <Steps items={releaseSteps} current={current} onStepClick={setCurrent} label="发布流程" />
    <div className="doc-example-row">
      <Button size="sm" variant="secondary" disabled={current <= 0} onClick={() => setCurrent(c => c - 1)}>上一步</Button>
      <Button size="sm" disabled={current >= releaseSteps.length - 1} onClick={() => setCurrent(c => c + 1)}>下一步</Button>
    </div>
  </div>;
}

function StepsVerticalError() {
  return <Steps orientation="vertical" current={2} status="error" items={[
    { title: '准备构建产物', description: '打包 ESM 与类型声明完成' },
    { title: '执行契约校验', description: 'API、目录与搜索索引一致' },
    { title: '跨端视觉抽检', description: '检测到窄屏溢出，待修复' },
  ]} label="构建诊断步骤" />;
}

function StepsDot() {
  return <Steps variant="dot" current={2} items={releaseSteps} label="极简点状步骤" />;
}

const sampleNavItems: readonly NavMenuItem[] = [
  { key: 'overview', label: '工作台概览', icon: <PanelsTopLeft size={16} /> },
  {
    key: 'components',
    label: '组件体系',
    icon: <ListChecks size={16} />,
    children: [
      { key: 'forms', label: '表单与选择器', badge: <Badge count={12} tone="neutral" /> },
      { key: 'data', label: '树形与数据引擎' },
      { key: 'media', label: '多媒体与展示' },
    ],
  },
  {
    key: 'docs',
    label: '文档规范',
    icon: <FileText size={16} />,
    children: [
      { key: 'tokens', label: '语义 Token' },
      { key: 'a11y', label: '无障碍基线' },
    ],
  },
  { key: 'archived', label: '已归档方案', icon: <Trash2 size={16} />, disabled: true },
];

function NavMenuBasic() {
  const [selected, setSelected] = useState('forms');
  return <div className="doc-example-stack">
    <NavMenu items={sampleNavItems} selectedKey={selected} defaultOpenKeys={['components']} onSelect={key => setSelected(key)} />
    <p className="doc-example-note">当前菜单项：{selected}</p>
  </div>;
}

function NavMenuCollapsed() {
  const [collapsed, setCollapsed] = useState(true);
  const [selected, setSelected] = useState('data');
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setCollapsed(c => !c)}>{collapsed ? '展开侧栏' : '收起为图标轨'}</Button></div>
    <NavMenu items={sampleNavItems} collapsed={collapsed} selectedKey={selected} defaultOpenKeys={['components']} onSelect={key => setSelected(key)} />
  </div>;
}

function NavMenuLinks() {
  return <NavMenu defaultSelectedKey="catalog" items={[
    { key: 'overview', label: '概览', href: '#/overview', icon: <PanelsTopLeft size={16} /> },
    { key: 'catalog', label: '组件目录', href: '#/catalog', icon: <ListChecks size={16} /> },
    { key: 'foundations', label: '视觉基础', href: '#/foundations', icon: <FileText size={16} /> },
  ]} label="链接导航示例" />;
}

const timelineEntries: readonly TimelineItem[] = [
  { time: '2026-12-19', title: 'F-04 框架级底座完成', description: '交付 Theme、Toaster、Command 与高频组件增强。', tone: 'success' },
  { time: '2026-12-22', title: 'F-05 Phase 1 启动与落地', description: '建立 ConfigProvider 国际化体系与 8 项全局基础组件。', tone: 'accent' },
  { time: '2026-12-23', title: 'F-05 Phase 2–4 连续推进', description: '零外部依赖完成表单深化、日期时间与企业级数据引擎。', tone: 'info' },
];

function TimelineBasic() {
  return <Timeline items={timelineEntries} label="里程碑时间轴" />;
}

function TimelinePending() {
  const [reverse, setReverse] = useState(false);
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setReverse(r => !r)}>{reverse ? '恢复正序' : '切换倒序'}</Button></div>
    <Timeline items={timelineEntries} reverse={reverse} pending="F-05 Phase 5 验收进行中…" label="进行中时间轴" />
  </div>;
}

function TimelineCustomDot() {
  return <Timeline items={[
    { time: '10:00', title: '合并代码审查意见', tone: 'success', dot: <ListChecks size={15} /> },
    { time: '14:30', title: '更新双语文档契约', tone: 'info', dot: <Pencil size={15} /> },
    { time: '18:00', title: '待处理视觉微调', tone: 'warning', dot: <Copy size={15} /> },
  ]} label="自定义图标时间轴" />;
}

function StatisticBasic() {
  return <div className="doc-example-row">
    <Card padding="sm"><Statistic title="共享组件条目" value={70} trend="up" trendValue="+20" /></Card>
    <Card padding="sm"><Statistic title="交互回归通过率" value={100} precision={1} suffix="%" trend="up" trendValue="50 / 50" /></Card>
    <Card padding="sm"><Statistic title="运行依赖增量" value={0} suffix="packages" trend="neutral" trendValue="零新增" /></Card>
  </div>;
}

function StatisticAffixes() {
  return <div className="doc-example-row">
    <Card padding="sm"><Statistic title="月度活跃请求" value={1284920} prefix="#" trend="up" trendValue="+14.2%" /></Card>
    <Card padding="sm"><Statistic title="P95 响应耗时" value={42.8} precision={1} suffix="ms" trend="down" trendValue="-8.4%" /></Card>
  </div>;
}

function StatisticLoading() {
  const [loading, setLoading] = useState(true);
  return <div className="doc-example-stack">
    <div><Button size="sm" variant="secondary" onClick={() => setLoading(v => !v)}>{loading ? '显示数值' : '切换骨架态'}</Button></div>
    <Card padding="sm"><Statistic title="已生成双语 API 行" value={842} loading={loading} /></Card>
  </div>;
}

function ResultSuccess() {
  return <Card><Result
    status="success"
    title="组件包构建与验证已通过"
    subTitle="全部静态检查、50 项契约单测与包体演练均已绿灯。"
    extra={<><Button>查看变更</Button><Button variant="secondary">返回目录</Button></>}
  /></Card>;
}

function ResultHttp() {
  return <Card><Result
    status="404"
    title="未找到请求的页面"
    subTitle="请检查路由地址或通过快捷命令 ⌘K 重新定位目标组件。"
    extra={<Button variant="secondary">回到概览</Button>}
  /></Card>;
}

function ResultErrorDetails() {
  return <Card><Result
    status="error"
    title="校验未通过"
    subTitle="提交前检测到 2 项契约漂移，请重新生成产物后重试。"
    extra={<Button variant="danger">重新检查</Button>}>
    <p className="doc-example-note">• component-api.generated.ts 与最新类型声明不一致</p>
    <p className="doc-example-note">• site-search.generated.ts 缺少新增组件别名</p>
  </Result></Card>;
}

function ImageBasic() {
  return <Image src={sampleGallerySvg} alt="RadishUI 渐变展示卡片" width={280} height={158} />;
}

function ImageFallback() {
  return <div className="doc-example-row">
    <Image src="invalid://broken-image" alt="资源封面加载失败" width={200} height={120} />
    <Image src={sampleGallerySvg} alt="关闭预览灯箱的静态图" width={200} height={120} preview={false} />
  </div>;
}

function ImageFit() {
  return <div className="doc-example-row">
    <Image src={sampleGallerySvg} alt="cover 填充模式" width={160} height={110} fit="cover" />
    <Image src={sampleGallerySvg} alt="contain 完整展示模式" width={160} height={110} fit="contain" />
  </div>;
}

function TypographyHeadings() {
  return <div className="doc-example-stack">
    <Typography.Title level={2}>RadishUI 语义排版体系</Typography.Title>
    <Typography.Title level={4} tone="secondary">跨平台共享层次与等宽可读性</Typography.Title>
    <Typography.Paragraph tone="secondary">
      通过统一的字号、行高与语义色调在信息密度与阅读舒适度间取得平衡，避免页面侧散落手写样式。
    </Typography.Paragraph>
  </div>;
}

function TypographyCopyable() {
  return <div className="doc-example-stack">
    <Typography.Text code copyable>npm run check:repo</Typography.Text>
    <div className="doc-example-row">
      <Typography.Text strong>加粗强调</Typography.Text>
      <Typography.Text tone="success">状态通过</Typography.Text>
      <Typography.Text tone="warning">待复核</Typography.Text>
      <Typography.Text tone="danger" del>已废弃字段</Typography.Text>
      <Typography.Text underline>下划线说明</Typography.Text>
    </div>
  </div>;
}

function TypographyEllipsis() {
  return <div style={{ maxWidth: 320 }}>
    <Typography.Paragraph ellipsis={2} tone="secondary">
      这是一段用于演示多行文本截断能力的较长说明文字：当容器宽度受限时，超过两行的内容将自动收束为省略号而不会破坏卡片或表格栅格结构。
    </Typography.Paragraph>
  </div>;
}

function TooltipBasic() {
  return <div className="doc-example-row"><Tooltip content="保存当前修改"><Button>保存</Button></Tooltip></div>;
}

function TooltipIcon() {
  return <div className="doc-example-row"><Tooltip content="添加资源"><IconButton label="添加资源"><Plus size={16} /></IconButton></Tooltip></div>;
}

function TooltipLink() {
  return <div className="doc-example-row"><Tooltip content="返回组件目录"><a className="text-link" href="#/catalog">组件目录</a></Tooltip></div>;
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

function AvatarFallback() {
  return <div className="doc-example-row">
    <Avatar name="林杏" />
    <Avatar name="Ada Lovelace" />
  </div>;
}

function AvatarImage() {
  return <div className="doc-example-row">
    <Avatar name="林杏" src={avatarImage} />
    <Avatar name="林杏" src={avatarImage} shape="square" />
  </div>;
}

function AvatarSizes() {
  return <div className="doc-example-row">
    <Avatar name="林杏" size="sm" />
    <Avatar name="林杏" size="md" />
    <Avatar name="林杏" size="lg" />
    <Avatar name="装饰头像" decorative size="sm" />
  </div>;
}

function TagBasic() {
  return <div className="doc-example-row">
    <Tag>组件</Tag>
    <Tag>令牌</Tag>
    <Tag>可访问性</Tag>
  </div>;
}

function TagLong() {
  return <div style={{ maxWidth: 220 }}>
    <Tag>这是一段较长的标签文本，用于检查换行与容器宽度</Tag>
  </div>;
}

function TagInline() {
  return <p>筛选条件：<Tag>文档</Tag> <Tag>清单</Tag>，共 2 项。</p>;
}

function StatusBadgeTones() {
  return <div className="doc-example-row">
    <StatusBadge tone="accent">青玉主轴</StatusBadge>
    <StatusBadge tone="neutral">草稿</StatusBadge>
    <StatusBadge tone="info">审核中</StatusBadge>
    <StatusBadge tone="success">已发布</StatusBadge>
    <StatusBadge tone="warning">待确认</StatusBadge>
    <StatusBadge tone="danger">失败</StatusBadge>
  </div>;
}

function StatusBadgeList() {
  return <div className="doc-example-stack">
    <div className="doc-example-row"><span>发布检查清单</span><StatusBadge tone="success">已发布</StatusBadge></div>
    <div className="doc-example-row"><span>接口规范</span><StatusBadge tone="info">审核中</StatusBadge></div>
    <div className="doc-example-row"><span>迁移记录</span><StatusBadge tone="warning">待确认</StatusBadge></div>
  </div>;
}

function StatusBadgeCompare() {
  return <div className="doc-example-row">
    <Tag>文档</Tag>
    <StatusBadge tone="success">已发布</StatusBadge>
    <span className="doc-example-note">Tag 表达分类，StatusBadge 表达状态。</span>
  </div>;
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

function PaginationBasic() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const total = 42;
  return <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
    onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />;
}

function PaginationSizes() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const total = 42;
  return <div className="doc-example-stack">
    <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
      pageSizeOptions={[5, 10, 20]} onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />
    <p className="doc-example-note">当前第 {page} 页，每页 {pageSize} 条。</p>
  </div>;
}

function PaginationSingle() {
  return <Pagination page={1} pageCount={1} pageSize={10} totalItems={8} onPageChange={() => {}} onPageSizeChange={() => {}} />;
}

function PaginationJump() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const total = 76;
  return <div className="doc-example-stack">
    <Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
      onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />
    <p className="doc-example-note">跳页输入非法值时提示 1–总页数之间的整数；按 Enter 提交。</p>
  </div>;
}

function TocBasic() {
  const [current, setCurrent] = useState('import');
  return <TableOfContents label="页内目录" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API' },
  ]} />;
}

function TocLevels() {
  return <TableOfContents label="章节" currentId="api" onNavigate={(_, event) => event.preventDefault()} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API', level: 3 },
    { id: 'keyboard', text: '键盘与可访问性', level: 3 },
  ]} />;
}

function TocNavigate() {
  const [current, setCurrent] = useState('overview');
  return <div className="doc-example-stack">
    <TableOfContents label="目录" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
      { id: 'overview', text: '概览' },
      { id: 'settings', text: '设置' },
    ]} />
    <p className="doc-example-note">当前：{current}</p>
  </div>;
}

function TocSections() {
  const [current, setCurrent] = useState('toc-overview');
  const items = [
    { id: 'toc-overview', text: '概览' },
    { id: 'toc-settings', text: '设置' },
    { id: 'toc-history', text: '历史' },
  ];
  return <div className="doc-example-stack">
    <TableOfContents label="页面章节" currentId={current} onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={items} />
    <Section title="概览" id="toc-overview"><p className="doc-example-note">当前项由页面状态驱动，目录不监听滚动。</p></Section>
    <Section title="设置" id="toc-settings"><p className="doc-example-note">点击目录切换 currentId，aria-current 随更新。</p></Section>
    <Section title="历史" id="toc-history"><p className="doc-example-note">示例只更新目录状态，不改变站点路由。</p></Section>
    <p className="doc-example-note">当前：{current}</p>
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

function TableBasic() {
  return <Table label="资源列表">
    <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
    <tbody>
      <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
      <tr><td>接口规范</td><td>文档</td><td>审核中</td></tr>
    </tbody>
  </Table>;
}

function TableNoSticky() {
  return <Table label="资源列表（不吸顶）" stickyHeader={false}>
    <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
    <tbody>
      <tr><td>迁移记录</td><td>文档</td><td>待确认</td></tr>
      <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
    </tbody>
  </Table>;
}

function TableLong() {
  return <Table label="长内容表格">
    <thead><tr><th scope="col">名称</th><th scope="col">说明</th></tr></thead>
    <tbody>
      <tr><td>发布检查清单</td><td>这是一段较长的说明，用于检查单元格换行与行高。</td></tr>
      <tr><td>接口规范与迁移记录</td><td>第二行内容。</td></tr>
    </tbody>
  </Table>;
}

function TableActions() {
  return <div className="doc-example-stack">
    <Table label="资源操作列表">
      <thead><tr><th scope="col">资源</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
      <tbody>
        <tr><td>发布检查清单</td><td><StatusBadge tone="success">已发布</StatusBadge></td>
          <td><IconButton label="编辑发布检查清单" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
        <tr><td>接口规范</td><td><StatusBadge tone="warning">审核中</StatusBadge></td>
          <td><IconButton label="编辑接口规范" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
      </tbody>
    </Table>
    <p className="doc-example-note">表格只负责结构；行内状态与操作由调用方组合，操作按钮保留独立可访问名称。</p>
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

function InputNumberBasic() {
  const [value, setValue] = useState(3);
  return <div className="doc-example-stack">
    <InputNumber value={value} onValueChange={next => setValue(next ?? 1)} min={1} max={10}
      increaseLabel="增加数量" decreaseLabel="减少数量" />
    <p className="doc-example-note">当前数量：{value}</p>
  </div>;
}

function InputNumberStep() {
  const [value, setValue] = useState(12.5);
  return <div className="doc-example-stack">
    <InputNumber value={value} onValueChange={next => setValue(next ?? 0)} min={0} max={100} step={0.5} />
    <p className="doc-example-note">当前价格：{value.toFixed(1)}</p>
  </div>;
}

function InputNumberField() {
  return <div className="doc-example-stack">
    <FormField label="每页条数" hint="范围 5–50。" error="每页条数需在 5–50 之间。">
      <InputNumber value={60} min={5} max={50} step={5} onValueChange={() => {}} />
    </FormField>
    <FormField label="只读数值">
      <InputNumber value={20} readOnly onValueChange={() => {}} />
    </FormField>
  </div>;
}

function EmptyBasic() {
  return <Empty icon={<Search aria-hidden="true" />} title="没有匹配的资源" description="调整筛选条件后重试。"
    action={<Button variant="secondary">清除筛选</Button>} />;
}

function EmptyInline() {
  return <Empty align="start" title="没有匹配的组件。"
    action={<Button variant="secondary" size="sm">清除搜索</Button>} />;
}

function EmptyFill() {
  return <div className="doc-empty-frame">
    <Empty fill title="还没有资源" description="新建第一份资源后会显示在这里。"
      action={<Button>新建资源</Button>} />
  </div>;
}

function UploadBasic() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  function add(selected: readonly File[]) {
    setFiles(current => [...current, ...selected.map(file => ({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type }))]);
  }
  return <Upload files={files} onFilesSelected={add}
    onRemove={file => setFiles(current => current.filter(item => item.id !== file.id))}
    removeLabel={file => `移除附件 ${file.name}`} prompt="拖入文件，或点击选择" />;
}

function UploadValidation() {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [error, setError] = useState('');
  function add(selected: readonly File[]) {
    let message = '';
    const next = [...files];
    for (const file of selected) {
      if (next.length >= 2) { message = '最多 2 个附件。'; break; }
      if (!/\.(md|txt|pdf)$/i.test(file.name)) { message = '只支持 .md / .txt / .pdf 文件。'; continue; }
      if (file.size > 1024 * 1024) { message = '单个附件不能超过 1 MB。'; continue; }
      next.push({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type });
    }
    setFiles(next);
    setError(message);
  }
  return <FormField label="附件" hint="最多 2 个 .md / .txt / .pdf 文件，每个不超过 1 MB。" error={error || undefined}>
    <Upload files={files} onFilesSelected={add}
      onRemove={file => { setFiles(current => current.filter(item => item.id !== file.id)); setError(''); }}
      removeLabel={file => `移除附件 ${file.name}`} prompt="拖入文件，或点击选择" accept=".md,.txt,.pdf" />
  </FormField>;
}

function UploadProgress() {
  const reading: UploadFile[] = [
    { id: 'spec', name: 'spec.md', size: 24 * 1024, type: 'text/markdown', progress: 64 },
    { id: 'notes', name: 'notes.txt', size: 8 * 1024, type: 'text/plain' },
  ];
  const disabled: UploadFile[] = [{ id: 'readme', name: 'readme.md', size: 4 * 1024, type: 'text/markdown' }];
  return <div className="doc-example-stack">
    <Upload files={reading} onFilesSelected={() => {}} onRemove={() => {}}
      removeLabel={file => `移除附件 ${file.name}`} prompt="拖入文件，或点击选择" />
    <Upload disabled files={disabled} onFilesSelected={() => {}} onRemove={() => {}}
      removeLabel={file => `移除附件 ${file.name}`} prompt="拖入文件，或点击选择" />
  </div>;
}

export const pilotExamples: Record<string, readonly PilotExample[]> = {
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
  ],
  input: [
    {
      id: 'basic',
      title: '基础输入',
      titleEn: 'Basic input',
      description: '标签、说明与输入由 FormField 关联；placeholder 只作提示。',
      descriptionEn: 'FormField associates the label, hint, and input; placeholder is only a prompt.',
      code: `<FormField label="资源名称" hint="最多 60 个字符。">
  <Input placeholder="例如：发布检查清单" />
</FormField>`,
      preview: <InputBasic />,
    },
    {
      id: 'surface',
      title: '表面',
      titleEn: 'Surface',
      description: 'outline 为默认；filled 用于强调或分组背景。',
      descriptionEn: 'outline is the default; use filled for emphasis or a grouped background.',
      code: `<div>
  <FormField label="描边表面"><Input placeholder="outline（默认）" /></FormField>
  <FormField label="填充表面"><Input surface="filled" placeholder="filled" /></FormField>
</div>`,
      preview: <InputSurface />,
    },
    {
      id: 'states',
      title: '错误与只读',
      titleEn: 'Error and read-only states',
      description: '错误由 FormField 传入；只读保留选择与复制。',
      descriptionEn: 'The error comes from FormField; read-only keeps selection and copy available.',
      code: `<div>
  <FormField label="资源名称" required error="名称不能为空。">
    <Input placeholder="请输入资源名称" />
  </FormField>
  <FormField label="资源 ID">
    <Input readOnly value="resource-042" />
  </FormField>
</div>`,
      preview: <InputStates />,
    },
    {
      id: 'controlled',
      title: '受控与长度',
      titleEn: 'Controlled value and length',
      description: 'value / onChange 由调用方持有；maxLength 交给原生输入约束。',
      descriptionEn: 'The caller owns value / onChange; maxLength is left to the native input constraint.',
      code: `import { useState } from 'react';

const [name, setName] = useState('发布检查清单');
const limit = 20;

<div>
  <FormField label="资源名称" hint="最多 20 个字符。">
    <Input value={name} maxLength={limit} onChange={event => setName(event.target.value)} />
  </FormField>
  <p>当前长度：{name.length} / {limit}</p>
</div>`,
      preview: <InputControlled />,
    },
    {
      id: 'affixes',
      title: '前后缀与一键清除',
      titleEn: 'Affixes and clear button',
      description: '通过 prefix / suffix 添加图标或单位，clearable 在有值时展示清除按钮并清空后自动回焦。',
      descriptionEn: 'Add icons or units via prefix / suffix; clearable reveals a clear button when non-empty and returns focus to the input.',
      code: `<Input prefix={<Search size={15} />} clearable clearLabel="清除关键词" value={query} onChange={e => setQuery(e.target.value)} onClear={() => setQuery('')} />
<Input prefix="https://" suffix=".radishx.com" value={domain} onChange={e => setDomain(e.target.value)} />`,
      preview: <InputAffixes />,
    },
    {
      id: 'password',
      title: '密码与显隐切换',
      titleEn: 'Password visibility toggle',
      description: '支持 Input.Password 与独立 PasswordInput，内置无障碍切换按钮并兼容 clearable 与受控显隐。',
      descriptionEn: 'Supports both Input.Password and standalone PasswordInput with an accessible visibility toggle, clearable, and controlled mode.',
      code: `<Input.Password clearable value={secret} onChange={e => setSecret(e.target.value)} onClear={() => setSecret('')} />
<PasswordInput visible={visible} onVisibleChange={setVisible} defaultValue="token-94bfcb5" />`,
      preview: <InputPasswordDemo />,
    },
    {
      id: 'show-count',
      title: '内置字数统计',
      titleEn: 'Built-in character counter',
      description: 'showCount 与 maxLength 联动呈现等宽字数统计，也支持自定义 formatter。',
      descriptionEn: 'showCount pairs with maxLength for a tabular character counter and accepts a custom formatter.',
      code: `<Input value={title} maxLength={24} showCount clearable onChange={e => setTitle(e.target.value)} />
<Input value={slug} maxLength={16} showCount={{ formatter: ({ count, maxLength }) => \`剩 \${(maxLength ?? 0) - count} 字\` }} onChange={e => setSlug(e.target.value)} />`,
      preview: <InputShowCountDemo />,
    },
  ],
  'input-number': [
    {
      id: 'basic',
      title: '基础步进',
      titleEn: 'Basic stepping',
      description: '受控值由调用方持有；min / max / step 约束步进与失焦钳制。',
      descriptionEn: 'The caller owns the controlled value; min / max / step constrain stepping and blur clamping.',
      code: `import { useState } from 'react';

const [value, setValue] = useState(3);

<div>
  <InputNumber value={value} onValueChange={next => setValue(next ?? 1)} min={1} max={10} />
  <p>当前数量：{value}</p>
</div>`,
      preview: <InputNumberBasic />,
    },
    {
      id: 'step',
      title: '精度与边界',
      titleEn: 'Precision and bounds',
      description: '小数步进按步长精度显示；方向键与按钮都不会越过 min / max。',
      descriptionEn: 'Decimal steps display at the step\'s precision; neither arrow keys nor buttons cross min / max.',
      code: `import { useState } from 'react';

const [value, setValue] = useState(12.5);

<div>
  <InputNumber value={value} onValueChange={next => setValue(next ?? 0)} min={0} max={100} step={0.5} />
  <p>当前价格：{value.toFixed(1)}</p>
</div>`,
      preview: <InputNumberStep />,
    },
    {
      id: 'field',
      title: '表单字段',
      titleEn: 'Form field',
      description: 'FormField 关联标签、说明与错误；只读数值保留显示不响应步进。',
      descriptionEn: 'FormField associates the label, hint, and error; a read-only value stays visible but ignores stepping.',
      code: `<FormField label="每页条数" hint="范围 5–50。"
  error="每页条数需在 5–50 之间。">
  <InputNumber value={60} min={5} max={50} step={5} onValueChange={() => {}} />
</FormField>
<FormField label="只读数值">
  <InputNumber value={20} readOnly onValueChange={() => {}} />
</FormField>`,
      preview: <InputNumberField />,
    },
  ],
  textarea: [
    {
      id: 'basic',
      title: '基础多行',
      titleEn: 'Basic multiline input',
      description: 'rows 只设初始可见行数；仍保留垂直 resize。',
      descriptionEn: 'rows sets only the initial visible line count; vertical resize is still available.',
      code: `<FormField label="资源说明">
  <Textarea rows={4} placeholder="一句话说明用途" />
</FormField>`,
      preview: <TextareaBasic />,
    },
    {
      id: 'surface',
      title: '表面',
      titleEn: 'Surface',
      description: '与 Input 使用同一组语义表面。',
      descriptionEn: 'Uses the same set of semantic surfaces as Input.',
      code: `<div>
  <FormField label="描边表面"><Textarea rows={3} placeholder="outline（默认）" /></FormField>
  <FormField label="填充表面"><Textarea rows={3} surface="filled" placeholder="filled" /></FormField>
</div>`,
      preview: <TextareaSurface />,
    },
    {
      id: 'states',
      title: '错误与只读',
      titleEn: 'Error and read-only states',
      description: '错误优先于 hint；只读不响应编辑。',
      descriptionEn: 'Errors take precedence over hint; read-only does not accept edits.',
      code: `<div>
  <FormField label="资源说明" error="说明不能超过 500 个字符。">
    <Textarea rows={3} defaultValue="超出长度限制的说明示例。" />
  </FormField>
  <FormField label="只读说明">
    <Textarea rows={3} readOnly value="只读内容保留选择与复制。" />
  </FormField>
</div>`,
      preview: <TextareaStates />,
    },
    {
      id: 'controlled',
      title: '受控与长度',
      titleEn: 'Controlled value and length',
      description: '受控多行输入与字符计数；仍保留原生垂直 resize。',
      descriptionEn: 'Controlled multiline input with a character count; native vertical resize is still available.',
      code: `import { useState } from 'react';

const [note, setNote] = useState('一段受控的多行说明。');
const limit = 40;

<div>
  <FormField label="资源说明">
    <Textarea rows={3} value={note} maxLength={limit} onChange={event => setNote(event.target.value)} />
  </FormField>
  <p>当前长度：{note.length} / {limit}</p>
</div>`,
      preview: <TextareaControlled />,
    },
    {
      id: 'show-count',
      title: '内置字数统计',
      titleEn: 'Built-in character counter',
      description: 'showCount 在底行右对齐显示当前字数与上限，不干扰原生垂直 resize。',
      descriptionEn: 'showCount renders a right-aligned counter below the textarea without blocking native vertical resize.',
      code: `<FormField label="变更摘要">
  <Textarea rows={3} value={summary} maxLength={120} showCount onChange={e => setSummary(e.target.value)} />
</FormField>`,
      preview: <TextareaShowCountDemo />,
    },
  ],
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
  'input-otp': [
    {
      id: 'basic',
      title: '基础验证码',
      titleEn: 'Basic verification code',
      description: '逐位输入数字并自动前进；粘贴多位会从当前位填充。',
      descriptionEn: 'Digits are entered cell by cell with automatic advance; pasting multiple digits fills from the current cell.',
      code: `import { useState } from 'react';

const [code, setCode] = useState('');

<InputOTP label="验证码" value={code} onValueChange={setCode} hint="6 位数字。" />`,
      preview: <InputOTPBasic />,
    },
    {
      id: 'error',
      title: '错误与必填',
      titleEn: 'Error and required states',
      description: 'error 替代 hint 并以 alert 播报，每一位输入都关联错误。',
      descriptionEn: 'error replaces hint and is announced as an alert, and every cell is associated with the error.',
      code: `<InputOTP label="验证码" value="123" onValueChange={() => {}} required error="验证码应为 6 位。" />`,
      preview: <InputOTPError />,
    },
    {
      id: 'form',
      title: '表单提交',
      titleEn: 'Form submission',
      description: '有 onEnterPress 时 Enter 只触发回调；提交按钮保留表单提交。',
      descriptionEn: 'With onEnterPress, Enter only triggers the callback; the submit button still submits the form.',
      code: `import { useState } from 'react';

const [code, setCode] = useState('');
const [submitted, setSubmitted] = useState('');

<form onSubmit={event => { event.preventDefault(); setSubmitted(code); }}>
  <InputOTP label="验证码" value={code} onValueChange={setCode} name="code" onEnterPress={() => setSubmitted(code)} />
  <div><Button type="submit">提交验证码</Button></div>
  <p>{submitted ? '已提交：' + submitted : 'Enter 触发 onEnterPress；提交按钮走表单提交。'}</p>
</form>`,
      preview: <InputOTPForm />,
    },
    {
      id: 'length',
      title: '位数与禁用',
      titleEn: 'Length and disabled state',
      description: 'length 控制位数；disabled 禁用全部输入位与隐藏字段。',
      descriptionEn: 'length controls the number of cells; disabled disables every cell and the hidden field.',
      code: `import { useState } from 'react';

const [code, setCode] = useState('');

<div>
  <InputOTP label="四位验证码" length={4} value={code} onValueChange={setCode} />
  <InputOTP label="禁用验证码" length={4} value="1234" onValueChange={() => {}} disabled />
</div>`,
      preview: <InputOTPLength />,
    },
  ],
  'tag-input': [
    {
      id: 'basic',
      title: '基础添加',
      titleEn: 'Basic tag entry',
      description: 'Enter 或添加按钮提交草稿；去重与上限由调用方决定。',
      descriptionEn: 'Enter or the add button commits the draft; deduplication and the limit are left to the caller.',
      code: `import { useState } from 'react';

const [tags, setTags] = useState(['发布', '验收']);
const [draft, setDraft] = useState('');
function add() {
  const next = draft.trim();
  if (!next) return;
  if (!tags.includes(next)) setTags([...tags, next]);
  setDraft('');
}

<FormField label="标签">
  <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft}
    onAdd={add} addLabel="添加" removeLabel={tag => '移除标签 ' + tag} />
</FormField>`,
      preview: <TagInputBasic />,
    },
    {
      id: 'delete',
      title: '回退删除',
      titleEn: 'Backspace removal',
      description: '输入框为空时 Backspace 删除最后一个标签，焦点回到输入框。',
      descriptionEn: 'Backspace on an empty input removes the last tag and returns focus to the input.',
      code: `const [tags, setTags] = useState(['组件', '令牌']);
const [draft, setDraft] = useState('');

<FormField label="标签">
  <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft}
    onAdd={() => {}} addLabel="添加" removeLabel={tag => '移除标签 ' + tag} />
</FormField>`,
      preview: <TagInputDelete />,
    },
    {
      id: 'disabled',
      title: '禁用',
      titleEn: 'Disabled state',
      description: '禁用后输入、添加与删除都不可用，现有标签仍可阅读。',
      descriptionEn: 'When disabled, input, adding, and removal are unavailable, while existing tags stay readable.',
      code: `<FormField label="标签">
  <TagInput value={['只读示例']} onValueChange={() => {}} draft="" onDraftChange={() => {}}
    onAdd={() => {}} addLabel="添加" removeLabel={tag => '移除标签 ' + tag} disabled />
</FormField>`,
      preview: <TagInputDisabled />,
    },
    {
      id: 'limit',
      title: '上限与错误',
      titleEn: 'Limit and error states',
      description: '去重与上限由调用方维护；达到上限时由 FormField 展示错误。',
      descriptionEn: 'The caller maintains deduplication and the limit; FormField shows the error when the limit is reached.',
      code: `import { useState } from 'react';

const [tags, setTags] = useState(['发布', '验收']);
const [draft, setDraft] = useState('');
const limit = 3;
const full = tags.length >= limit;
function add() {
  const next = draft.trim();
  if (!next || tags.includes(next) || full) return;
  setTags([...tags, next]);
  setDraft('');
}

<FormField label="标签" hint="最多 3 个。"
  error={full ? '已达上限，先删除一个标签再添加。' : undefined}>
  <TagInput value={tags} onValueChange={setTags} draft={draft} onDraftChange={setDraft}
    onAdd={add} addLabel="添加" removeLabel={tag => '移除标签 ' + tag} />
</FormField>`,
      preview: <TagInputLimit />,
    },
  ],
  upload: [
    {
      id: 'basic',
      title: '选择与移除',
      titleEn: 'Selecting and removing files',
      description: '点击或拖入文件后显示名称与大小；删除后焦点回到下一个删除按钮，没有剩余文件时回到选择器。',
      descriptionEn: 'Choosing or dropping files lists names and sizes; after removal focus moves to the next remove button, or back to the picker when none remain.',
      code: `import { useState } from 'react';
import { Upload, type UploadFile } from '@radishintelligence/radish-ui-react';

const [files, setFiles] = useState<UploadFile[]>([]);
function add(selected: readonly File[]) {
  setFiles(current => [...current, ...selected.map(file => ({
    id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type,
  }))]);
}

<Upload files={files} onFilesSelected={add}
  onRemove={file => setFiles(current => current.filter(item => item.id !== file.id))}
  removeLabel={file => '移除附件 ' + file.name} prompt="拖入文件，或点击选择" />`,
      preview: <UploadBasic />,
    },
    {
      id: 'validation',
      title: '类型、大小与数量校验',
      titleEn: 'Type, size, and count validation',
      description: 'Upload 只负责选择与展示；文件类型、大小、数量与去重由调用方校验，错误通过 FormField 播报。',
      descriptionEn: 'Upload only selects and lists files; the caller validates type, size, count, and duplicates, and reports errors through FormField.',
      code: `const [files, setFiles] = useState<UploadFile[]>([]);
const [error, setError] = useState('');

function add(selected: readonly File[]) {
  let message = '';
  const next = [...files];
  for (const file of selected) {
    if (next.length >= 2) { message = '最多 2 个附件。'; break; }
    if (!/\\.(md|txt|pdf)$/i.test(file.name)) { message = '只支持 .md / .txt / .pdf 文件。'; continue; }
    if (file.size > 1024 * 1024) { message = '单个附件不能超过 1 MB。'; continue; }
    next.push({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type });
  }
  setFiles(next);
  setError(message);
}

<FormField label="附件" hint="最多 2 个 .md / .txt / .pdf 文件，每个不超过 1 MB。" error={error || undefined}>
  <Upload files={files} onFilesSelected={add}
    onRemove={file => setFiles(current => current.filter(item => item.id !== file.id))}
    removeLabel={file => '移除附件 ' + file.name} prompt="拖入文件，或点击选择" accept=".md,.txt,.pdf" />
</FormField>`,
      preview: <UploadValidation />,
    },
    {
      id: 'progress',
      title: '进度与禁用',
      titleEn: 'Progress and disabled states',
      description: 'files 中的 progress 由调用方维护（本地读取或上传进度），提供时显示进度条；disabled 同时禁用选择、拖入与删除。',
      descriptionEn: 'The caller maintains progress in files (local read or upload progress) and the bar appears when provided; disabled turns off selection, dropping, and removal.',
      code: `const files: UploadFile[] = [
  { id: 'spec', name: 'spec.md', size: 24576, type: 'text/markdown', progress: 64 },
  { id: 'notes', name: 'notes.txt', size: 8192, type: 'text/plain' },
];

<Upload files={files} onFilesSelected={() => {}} onRemove={() => {}}
  removeLabel={file => '移除附件 ' + file.name} prompt="拖入文件，或点击选择" />

<Upload disabled files={files.slice(1)} onFilesSelected={() => {}} onRemove={() => {}}
  removeLabel={file => '移除附件 ' + file.name} prompt="拖入文件，或点击选择" />`,
      preview: <UploadProgress />,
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
  dialog: [
    {
      id: 'basic',
      title: '基础对话框',
      titleEn: 'Basic dialog',
      description: '标题、说明与底部操作；Escape 与遮罩走同一关闭回调。',
      descriptionEn: 'Title, description, and footer actions; Escape and the overlay use the same close callback.',
      code: `import { useState } from 'react';

const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>打开对话框</Button>
  <Dialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后资源对当前工作区可见。"
    footer={<>
      <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
      <Button onClick={() => setOpen(false)}>发布</Button>
    </>}>
    <p>确认发布这条资源？发布后仍可撤回。</p>
  </Dialog>
</>`,
      preview: <DialogBasic />,
    },
    {
      id: 'focus',
      title: '初始焦点',
      titleEn: 'Initial focus',
      description: 'initialFocusRef 把焦点放到输入框；关闭后回到打开按钮。',
      descriptionEn: 'initialFocusRef puts focus on the input; closing returns focus to the opening button.',
      code: `import { useRef, useState } from 'react';

const [open, setOpen] = useState(false);
const nameRef = useRef<HTMLInputElement>(null);

<>
  <Button onClick={() => setOpen(true)}>重命名资源</Button>
  <Dialog open={open} onOpenChange={setOpen} title="重命名资源" initialFocusRef={nameRef}
    footer={<>
      <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
      <Button onClick={() => setOpen(false)}>保存</Button>
    </>}>
    <FormField label="资源名称"><Input ref={nameRef} defaultValue="发布检查清单" /></FormField>
  </Dialog>
</>`,
      preview: <DialogFocus />,
    },
    {
      id: 'loading',
      title: '关闭按钮禁用',
      titleEn: 'Disabled close button',
      description: 'closeDisabled 保留头部关闭按钮但不允许点击，适合处理中状态。',
      descriptionEn: 'closeDisabled keeps the header close button visible but not clickable, which suits an in-progress state.',
      code: `const [open, setOpen] = useState(false);

<Dialog open={open} onOpenChange={setOpen} title="正在发布" closeDisabled
  footer={<Button loading>发布中</Button>}>
  <p>处理中不能使用头部关闭按钮；完成后才能关闭。</p>
</Dialog>`,
      preview: <DialogLoading />,
    },
    {
      id: 'form',
      title: '表单对话框',
      titleEn: 'Form dialog',
      description: '对话框内承载表单与校验；保存后关闭并把焦点还给入口。',
      descriptionEn: 'The dialog hosts a form and its validation; saving closes it and returns focus to the entry point.',
      code: `import { useState } from 'react';

const [open, setOpen] = useState(false);
const [name, setName] = useState('');
const [saved, setSaved] = useState('');

<>
  <div>
    <Button onClick={() => setOpen(true)}>编辑资源</Button>
    {saved && <p>已保存：{saved}</p>}
  </div>
  <Dialog open={open} onOpenChange={setOpen} title="编辑资源"
    footer={<>
      <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
      <Button disabled={!name.trim()} onClick={() => { setSaved(name.trim()); setOpen(false); }}>保存</Button>
    </>}>
    <FormField label="资源名称">
      <Input value={name} onChange={event => setName(event.target.value)} placeholder="例如：发布检查清单" />
    </FormField>
  </Dialog>
</>`,
      preview: <DialogForm />,
    },
  ],
  drawer: [
    {
      id: 'basic',
      title: '基础抽屉',
      titleEn: 'Basic drawer',
      description: '与 Dialog 同一合同，从侧边打开；正文可放置表单。',
      descriptionEn: 'Opens from the side under the same contract as Dialog; the body can hold a form.',
      code: `const [open, setOpen] = useState(false);
const [kind, setKind] = useState('document');

<>
  <Button onClick={() => setOpen(true)}>打开筛选抽屉</Button>
  <Drawer open={open} onOpenChange={setOpen} title="筛选"
    footer={<Button onClick={() => setOpen(false)}>应用筛选</Button>}>
    <FormField label="资源类型">
      <Select value={kind} onValueChange={setKind} options={[
        { value: 'document', label: '文档' },
        { value: 'checklist', label: '清单' },
        { value: 'example', label: '范例' },
      ]} />
    </FormField>
  </Drawer>
</>`,
      preview: <DrawerBasic />,
    },
    {
      id: 'long',
      title: '长内容',
      titleEn: 'Long content',
      description: '正文滚动时 footer 保持可见；关闭后焦点回到入口。',
      descriptionEn: 'The footer stays visible while the body scrolls; closing returns focus to the entry point.',
      code: `const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>打开长内容抽屉</Button>
  <Drawer open={open} onOpenChange={setOpen} title="资源详情" footer={<Button onClick={() => setOpen(false)}>关闭</Button>}>
    <div>
      <p>正文可滚动，footer 保持可见。</p>
      <p>这里是较长的说明内容，用于检查抽屉在窄屏与长文本下的滚动与留白。</p>
      <p>抽屉关闭后焦点回到打开它的按钮。</p>
    </div>
  </Drawer>
</>`,
      preview: <DrawerLong />,
    },
    {
      id: 'loading',
      title: '关闭按钮禁用',
      titleEn: 'Disabled close button',
      description: '同步期间禁用头部关闭按钮，操作区显示 loading。',
      descriptionEn: 'While syncing, the header close button is disabled and the action area shows loading.',
      code: `const [open, setOpen] = useState(false);

<Drawer open={open} onOpenChange={setOpen} title="正在同步" closeDisabled
  footer={<Button loading>同步中</Button>}>
  <p>同步期间禁用头部关闭按钮。</p>
</Drawer>`,
      preview: <DrawerLoading />,
    },
    {
      id: 'bottom',
      title: '底部编排',
      titleEn: 'Bottom sheet',
      description: 'side="bottom" 使用同一抽屉合同；窄屏承载详情，焦点与 Escape 行为不变。',
      descriptionEn: 'side="bottom" uses the same drawer contract; narrow screens host details there, with unchanged focus and Escape behavior.',
      code: `const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>打开底部抽屉</Button>
  <Drawer side="bottom" open={open} onOpenChange={setOpen} title="资源详情"
    footer={<Button onClick={() => setOpen(false)}>打开资源</Button>}>
    <p>正文可滚动；窄屏占满宽度，从 481px 起居中显示。</p>
  </Drawer>
</>`,
      preview: <DrawerBottom />,
    },
    {
      id: 'four-sides',
      title: '四方位与三档尺寸',
      titleEn: 'Four sides and three sizes',
      description: '支持 right / left / top / bottom 四个出现方位与 sm / md / lg 三档尺寸预设。',
      descriptionEn: 'Supports right, left, top, and bottom placements alongside sm, md, and lg size presets.',
      code: `<Drawer open={open} onOpenChange={setOpen} side="left" size="lg" title="抽屉标题">
  <p>四方位与三档尺寸共享同一无障碍合同。</p>
</Drawer>`,
      preview: <DrawerFourSidesDemo />,
    },
  ],
  'confirm-dialog': [
    {
      id: 'danger',
      title: '危险确认',
      titleEn: 'Danger confirmation',
      description: 'tone="danger" 使用危险按钮；初始焦点在取消。',
      descriptionEn: 'tone="danger" uses the danger button; initial focus is on cancel.',
      code: `const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>删除资源</Button>
  <ConfirmDialog open={open} onOpenChange={setOpen} title="删除资源" description="删除后不可恢复。"
    confirmLabel="删除" cancelLabel="取消" tone="danger" onConfirm={() => setOpen(false)}>
    <p>“发布检查清单”将被永久删除。</p>
  </ConfirmDialog>
</>`,
      preview: <ConfirmDialogDanger />,
    },
    {
      id: 'default',
      title: '默认确认',
      titleEn: 'Default confirmation',
      description: '默认 tone 使用主要按钮；确认回调由调用方关闭。',
      descriptionEn: 'The default tone uses the primary button; the caller closes the dialog in the confirm callback.',
      code: `const [open, setOpen] = useState(false);

<>
  <Button onClick={() => setOpen(true)}>发布资源</Button>
  <ConfirmDialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后对当前工作区可见。"
    confirmLabel="发布" cancelLabel="取消" onConfirm={() => setOpen(false)}>
    <p>确认发布这条资源？</p>
  </ConfirmDialog>
</>`,
      preview: <ConfirmDialogDefault />,
    },
    {
      id: 'loading',
      title: '确认中',
      titleEn: 'Confirming',
      description: 'loading 时拦截关闭并禁用取消与头部关闭按钮。',
      descriptionEn: 'While loading, dismissal is blocked and both cancel and the header close button are disabled.',
      code: `const [open, setOpen] = useState(false);
const [loading, setLoading] = useState(false);

<ConfirmDialog open={open} onOpenChange={setOpen} title="发布资源" description="发布后对当前工作区可见。"
  confirmLabel="发布" cancelLabel="取消" loading={loading}
  onConfirm={() => { setLoading(true); window.setTimeout(() => { setLoading(false); setOpen(false); }, 1200); }}>
  <p>加载期间不能关闭或取消。</p>
</ConfirmDialog>`,
      preview: <ConfirmDialogLoading />,
    },
  ],
  menu: [
    {
      id: 'basic',
      title: '基础菜单',
      titleEn: 'Basic menu',
      description: '选择动作可用 onSelect；危险项加分隔线与 danger 样式。',
      descriptionEn: 'onSelect handles the chosen action; danger items add a separator and danger styling.',
      code: `<Menu trigger={<Button variant="secondary">更多操作</Button>} items={[
  { id: 'edit', label: '编辑', onSelect: () => {} },
  { id: 'duplicate', label: '复制', onSelect: () => {} },
  { id: 'delete', label: '删除', danger: true, separatorBefore: true, onSelect: () => {} },
]} />`,
      preview: <MenuBasic />,
    },
    {
      id: 'grouped',
      title: '分组与禁用',
      titleEn: 'Groups and disabled items',
      description: 'label 提供分组标题；禁用项不响应选择。',
      descriptionEn: 'label provides a group heading; disabled items do not respond to selection.',
      code: `<Menu trigger={<Button variant="secondary">归档操作</Button>} label="资源" items={[
  { id: 'open', label: '打开', onSelect: () => {} },
  { id: 'download', label: '下载', disabled: true },
  { id: 'archive', label: '归档', separatorBefore: true, onSelect: () => {} },
]} />`,
      preview: <MenuGrouped />,
    },
    {
      id: 'links',
      title: '链接项',
      titleEn: 'Link items',
      description: '提供 href 时渲染为链接，保留键盘与焦点行为。',
      descriptionEn: 'When href is provided, the item renders as a link while preserving keyboard and focus behavior.',
      code: `<Menu trigger={<Button variant="secondary">前往</Button>} items={[
  { id: 'catalog', label: '组件目录', href: '#/catalog' },
  { id: 'button', label: 'Button 文档', href: '#/components/button' },
]} />`,
      preview: <MenuLinks />,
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
  'inline-alert': [
    {
      id: 'tones',
      title: '状态层级',
      titleEn: 'Tone levels',
      description: '四种语气对应不同图标与播报角色；danger 立即播报。',
      descriptionEn: 'Four tones map to different icons and announcement roles; danger is announced immediately.',
      code: `<div>
  <InlineAlert tone="info">资源会在保存后同步。</InlineAlert>
  <InlineAlert tone="success">发布成功。</InlineAlert>
  <InlineAlert tone="warning">有 2 个标签待确认。</InlineAlert>
  <InlineAlert tone="danger">保存失败，请重试。</InlineAlert>
</div>`,
      preview: <InlineAlertTones />,
    },
    {
      id: 'title',
      title: '带标题',
      titleEn: 'Alert with a title',
      description: 'title 提供加粗摘要，正文保持简短。',
      descriptionEn: 'title provides a bold summary, and the body stays short.',
      code: `<InlineAlert tone="warning" title="待处理">有 2 个标签待确认，确认后才能发布。</InlineAlert>`,
      preview: <InlineAlertTitle />,
    },
    {
      id: 'long',
      title: '长内容',
      titleEn: 'Long content',
      description: '错误保留为页面内容，不只放在 Toast 或 Tooltip 中。',
      descriptionEn: 'Keep errors in page content, not only in a Toast or Tooltip.',
      code: `<InlineAlert tone="danger" title="同步失败">
  <p>服务器暂时不可用，本地草稿已保留。恢复网络后重试，或稍后再打开此页。</p>
</InlineAlert>`,
      preview: <InlineAlertLong />,
    },
    {
      id: 'action',
      title: '带操作入口',
      titleEn: 'Alert with an action',
      description: '提示正文可包含操作按钮；错误文案本身仍需保留在页面。',
      descriptionEn: 'The alert body can include an action button; the error text itself still belongs on the page.',
      code: `import { useState } from 'react';

const [message, setMessage] = useState('');

<div>
  <InlineAlert tone="warning" title="待处理">
    有 2 个标签待确认，确认后才能发布。
    <div>
      <Button size="sm" variant="secondary" onClick={() => setMessage('已打开标签确认。')}>确认标签</Button>
      <Button size="sm" variant="ghost" onClick={() => setMessage('已稍后处理。')}>稍后处理</Button>
    </div>
  </InlineAlert>
  <p>{message || '提示内可放操作入口，但错误文案本身仍需保留在页面。'}</p>
</div>`,
      preview: <InlineAlertAction />,
    },
  ],
  empty: [
    {
      id: 'basic',
      title: '基础空态',
      titleEn: 'Basic empty state',
      description: '图标、主文案、说明与操作；默认居中并保留最小高度。',
      descriptionEn: 'Icon, title, description, and action; centered by default with a minimum height.',
      code: `<Empty icon={<Search aria-hidden="true" />} title="没有匹配的资源" description="调整筛选条件后重试。"
  action={<Button variant="secondary">清除筛选</Button>} />`,
      preview: <EmptyBasic />,
    },
    {
      id: 'inline',
      title: '行内空态',
      titleEn: 'Inline empty state',
      description: 'start 对齐用于工具栏下方；不占满列表区域。',
      descriptionEn: 'Use start alignment below a toolbar; it does not fill the list area.',
      code: `<Empty align="start" title="没有匹配的组件。"
  action={<Button variant="secondary" size="sm">清除搜索</Button>} />`,
      preview: <EmptyInline />,
    },
    {
      id: 'fill',
      title: '填满容器',
      titleEn: 'Filling the container',
      description: 'fill 让空态占满父容器，适合表格 / 列表滚动区。',
      descriptionEn: 'fill lets the empty state fill its parent container, which suits table or list scroll areas.',
      code: `<div className="doc-empty-frame">
  <Empty fill title="还没有资源" description="新建第一份资源后会显示在这里。"
    action={<Button>新建资源</Button>} />
</div>`,
      preview: <EmptyFill />,
    },
  ],
  skeleton: [
    {
      id: 'basic',
      title: '基础占位',
      titleEn: 'Basic placeholder',
      description: '宽高由 width / height 控制；纯展示且 aria-hidden。',
      descriptionEn: 'width / height set the dimensions; purely presentational and aria-hidden.',
      code: `<div>
  <Skeleton width={240} height={16} />
  <Skeleton width="60%" height={12} />
</div>`,
      preview: <SkeletonBasic />,
    },
    {
      id: 'text',
      title: '文本骨架',
      titleEn: 'Text skeleton',
      description: '多行文本用百分比宽度模拟段落。',
      descriptionEn: 'Multi-line text uses percentage widths to imitate a paragraph.',
      code: `<div>
  <Skeleton width="100%" height={14} />
  <Skeleton width="80%" height={14} />
  <Skeleton width="60%" height={14} />
</div>`,
      preview: <SkeletonText />,
    },
    {
      id: 'card',
      title: '卡片骨架',
      titleEn: 'Card skeleton',
      description: '组合头像与两行文本骨架；加载完成后移除。',
      descriptionEn: 'Combines an avatar and a two-line text skeleton; remove it once loading finishes.',
      code: `<div>
  <Skeleton width={40} height={40} />
  <div>
    <Skeleton width="70%" height={14} />
    <Skeleton width="40%" height={14} />
  </div>
</div>`,
      preview: <SkeletonCard />,
    },
  ],
  toast: [
    {
      id: 'queue',
      title: '命令式队列与语义层级',
      titleEn: 'Imperative queue and tones',
      description: '在应用根部挂载一次 Toaster，任意位置调用 toast.success / info / warning / error 堆叠弹出。',
      descriptionEn: 'Mount Toaster once at the app root and call toast.success / info / warning / error from anywhere to stack notifications.',
      code: `import { Button, Toaster, toast } from '@radishintelligence/radish-ui-react';

// 在应用根部挂载一次
<Toaster position="bottom-right" />

// 任意位置命令式触发
<Button onClick={() => toast.success('配置已保存')}>成功通知</Button>
<Button variant="secondary" onClick={() => toast.info('已同步工作区索引')}>信息提示</Button>
<Button variant="secondary" onClick={() => toast.warning('本地存储空间接近上限')}>警告提示</Button>
<Button variant="danger-soft" onClick={() => toast.error('保存失败，请检查网络连接')}>错误通知</Button>`,
      preview: <ToastQueueDemo />,
    },
    {
      id: 'action',
      title: '说明文案、操作按钮与清空',
      titleEn: 'Description, action, and dismiss',
      description: '传入稳定 id 可原地更新对应条目；action 按钮触发后自动关闭，toast.dismiss() 可清空队列。',
      descriptionEn: 'Pass a stable id to update an entry in place; clicking action dismisses it, and toast.dismiss() clears the queue.',
      code: `<Button variant="secondary" onClick={() => toast({
  id: 'archive-doc',
  title: '已归档「发布检查清单」',
  description: '可在回收区恢复或立即撤销。',
  tone: 'info',
  action: { label: '撤销', onClick: handleUndo },
})}>归档资源</Button>
<Button variant="ghost" onClick={() => toast.dismiss()}>清空通知</Button>`,
      preview: <ToastActionDemo />,
    },
    {
      id: 'basic',
      title: '受控单条 Toast（向后兼容）',
      titleEn: 'Controlled single Toast',
      description: '已有受控 API 保持兼容；open / onOpenChange 控制显示，4.5 秒后自动关闭。',
      descriptionEn: 'The controlled API remains compatible; open / onOpenChange manage visibility with a 4.5-second auto-dismiss.',
      code: `import { useState } from 'react';

const [open, setOpen] = useState(false);

<>
  <div><Button onClick={() => setOpen(true)}>显示通知</Button></div>
  <Toast open={open} onOpenChange={setOpen} message="资源已保存" />
</>`,
      preview: <ToastBasic />,
    },
    {
      id: 'refresh',
      title: '吸顶避让与重复刷新',
      titleEn: 'Sticky offset and repeat refresh',
      description: 'offsetTop 避让吸顶顶栏，递增 triggerKey 原地重启倒计时而不卸载组件。',
      descriptionEn: 'offsetTop clears a sticky header, and incrementing triggerKey restarts the countdown in place without unmounting Toast.',
      code: `const [open, setOpen] = useState(false);
const [count, setCount] = useState(0);

<>
  <Button variant="secondary" onClick={() => { setCount(c => c + 1); setOpen(true); }}>
    复制链接（第 {count} 次）
  </Button>
  <Toast open={open} onOpenChange={setOpen} triggerKey={count} offsetTop={64} message={\`已复制分享链接（第 \${count} 次）\`} />
</>`,
      preview: <ToastRefresh />,
    },
  ],
  popover: [
    {
      id: 'basic',
      title: '基础浮层与箭头',
      titleEn: 'Basic popover with arrow',
      description: '点击或键盘激活触发器展开，Escape 或点击外部关闭并回焦。',
      descriptionEn: 'Opens from the trigger via pointer or keyboard; Escape or outside click closes and returns focus.',
      code: `<Popover arrow ariaLabel="工作区状态" trigger={<Button variant="secondary">查看状态</Button>}>
  <strong>工作区已就绪</strong>
  <p>所有本地变更仅保存在当前浏览器。</p>
</Popover>`,
      preview: <PopoverBasic />,
    },
    {
      id: 'placement',
      title: '方位与对齐',
      titleEn: 'Side and alignment',
      description: 'side 与 align 指定首选弹出方向，接近视口边缘时自动碰撞翻转。',
      descriptionEn: 'side and align set the preferred placement, flipping automatically when close to viewport edges.',
      code: `<Popover side="top" align="start" arrow trigger={<Button variant="secondary">上方展开</Button>}>
  优先向上弹出，空间不足时自动翻转。
</Popover>
<Popover side="right" align="center" arrow trigger={<Button variant="secondary">右侧展开</Button>}>
  从触发器右侧展开并保留 12px 碰撞留白。
</Popover>`,
      preview: <PopoverPlacement />,
    },
    {
      id: 'controlled',
      title: '受控短表单',
      titleEn: 'Controlled inline form',
      description: '受控 open / onOpenChange 适合带提交或取消按钮的轻表单操作。',
      descriptionEn: 'Controlled open / onOpenChange fits lightweight inline forms with explicit confirm or cancel actions.',
      code: `const [open, setOpen] = useState(false);
const [note, setNote] = useState('v26.12.1 验收备注');

<Popover open={open} onOpenChange={setOpen} align="start" ariaLabel="快速备注"
  trigger={<Button>编辑备注</Button>}>
  <FormField label="备注内容">
    <Input value={note} onChange={event => setNote(event.target.value)} />
  </FormField>
  <Button size="sm" onClick={() => setOpen(false)}>完成</Button>
</Popover>`,
      preview: <PopoverControlled />,
    },
  ],
  tooltip: [
    {
      id: 'button',
      title: '按钮提示',
      titleEn: 'Button tooltip',
      description: '悬停 400ms 或键盘聚焦显示。',
      descriptionEn: 'Shows after 400ms of hover or on keyboard focus.',
      code: `<Tooltip content="保存当前修改">
  <Button>保存</Button>
</Tooltip>`,
      preview: <TooltipBasic />,
    },
    {
      id: 'icon',
      title: '图标按钮',
      titleEn: 'Icon button',
      description: '补充已有可访问名称，不替代 label。',
      descriptionEn: 'Supplements an existing accessible name; it does not replace a label.',
      code: `<Tooltip content="添加资源">
  <IconButton label="添加资源"><Plus size={16} /></IconButton>
</Tooltip>`,
      preview: <TooltipIcon />,
    },
    {
      id: 'link',
      title: '链接提示',
      titleEn: 'Link tooltip',
      description: 'Escape 关闭；触屏没有悬停，必要说明不能只放这里。',
      descriptionEn: 'Escape closes it; touch screens have no hover, so essential information must not live only here.',
      code: `<Tooltip content="返回组件目录">
  <a href="#/catalog">组件目录</a>
</Tooltip>`,
      preview: <TooltipLink />,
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
  avatar: [
    {
      id: 'fallback',
      title: '首字回退',
      titleEn: 'Initial fallback',
      description: '没有图片时取名字首字；中文单字与英文缩写都可用。',
      descriptionEn: 'Without an image, the initial comes from the name; a single Chinese character and English initials both work.',
      code: `<div>
  <Avatar name="林杏" />
  <Avatar name="Ada Lovelace" />
</div>`,
      preview: <AvatarFallback />,
    },
    {
      id: 'image',
      title: '图片与形状',
      titleEn: 'Image and shape',
      description: 'src 加载失败回退到首字；shape 控制圆形或圆角方形。',
      descriptionEn: 'A failed src load falls back to the initial; shape selects a circle or a rounded square.',
      code: `const avatarImage = '/avatar.svg';

<Avatar name="林杏" src={avatarImage} />
<Avatar name="林杏" src={avatarImage} shape="square" />`,
      preview: <AvatarImage />,
    },
    {
      id: 'sizes',
      title: '尺寸与装饰',
      titleEn: 'Sizes and decoration',
      description: '三档尺寸；decorative 时对辅助技术隐藏。',
      descriptionEn: 'Three sizes; decorative avatars are hidden from assistive technology.',
      code: `<div>
  <Avatar name="林杏" size="sm" />
  <Avatar name="林杏" size="md" />
  <Avatar name="林杏" size="lg" />
  <Avatar name="装饰头像" decorative size="sm" />
</div>`,
      preview: <AvatarSizes />,
    },
    {
      id: 'group',
      title: '头像叠堆与溢出计数',
      titleEn: 'Avatar group and overflow',
      description: 'AvatarGroup 统一子头像尺寸与描边隔离，超出 max 自动折叠为 +N 头像。',
      descriptionEn: 'AvatarGroup applies uniform sizing and ring separation, collapsing items past max into a +N pill.',
      code: `<AvatarGroup max={3} size="md">
  <Avatar name="林杏" />
  <Avatar name="陈舟" />
  <Avatar name="苏禾" />
  <Avatar name="周序" />
  <Avatar name="许宁" />
</AvatarGroup>`,
      preview: <AvatarGroupDemo />,
    },
  ],
  badge: [
    {
      id: 'basic',
      title: '角标计数与红点',
      titleEn: 'Count badges and dots',
      description: '包裹按钮或头像时自动定位右上角，超出 overflowCount 显示为 99+。',
      descriptionEn: 'Anchors to the top-right of wrapped controls and caps numbers past overflowCount as 99+.',
      code: `<Badge count={5}><Button variant="secondary" size="sm">未读消息</Button></Badge>
<Badge count={128} overflowCount={99}><Button variant="secondary" size="sm">通知中心</Button></Badge>
<Badge dot tone="accent"><Avatar name="林杏" /></Badge>`,
      preview: <BadgeBasic />,
    },
    {
      id: 'tones',
      title: '独立徽标与六档语义色',
      titleEn: 'Standalone badges and tones',
      description: '无 children 时内联渲染，showZero 控制计数为 0 时是否保留。',
      descriptionEn: 'Renders inline without children; showZero keeps count=0 visible.',
      code: `<Badge count={3} tone="danger" />
<Badge count={12} tone="accent" />
<Badge count={8} tone="info" />
<Badge count={99} tone="success" />
<Badge count={2} tone="warning" />
<Badge count={0} showZero tone="neutral" />`,
      preview: <BadgeTones />,
    },
    {
      id: 'status',
      title: '行内状态点',
      titleEn: 'Inline status dots',
      description: '传入 text 时呈现紧凑的圆点 + 文本状态指示。',
      descriptionEn: 'Passing text renders a compact colored dot paired with status copy.',
      code: `<Badge tone="success" text="运行中" />
<Badge tone="warning" text="同步延迟" />
<Badge tone="danger" text="连接异常" />`,
      preview: <BadgeStatus />,
    },
  ],
  tag: [
    {
      id: 'basic',
      title: '基础标签',
      titleEn: 'Basic tag',
      description: '中性文本标签；状态语义请用 StatusBadge。',
      descriptionEn: 'Neutral text tag; use StatusBadge for status semantics.',
      code: `<div>
  <Tag>组件</Tag>
  <Tag>令牌</Tag>
  <Tag>可访问性</Tag>
</div>`,
      preview: <TagBasic />,
    },
    {
      id: 'long',
      title: '长文本',
      titleEn: 'Long text',
      description: '容器宽度决定换行，不截断内容。',
      descriptionEn: 'The container width decides wrapping; content is not truncated.',
      code: `<div style={{ maxWidth: 220 }}>
  <Tag>这是一段较长的标签文本，用于检查换行与容器宽度</Tag>
</div>`,
      preview: <TagLong />,
    },
    {
      id: 'inline',
      title: '行内组合',
      titleEn: 'Inline composition',
      description: '行内与文本混排时保持基线对齐。',
      descriptionEn: 'Keeps baseline alignment when mixed inline with text.',
      code: `<p>筛选条件：<Tag>文档</Tag> <Tag>清单</Tag>，共 2 项。</p>`,
      preview: <TagInline />,
    },
  ],
  'status-badge': [
    {
      id: 'tones',
      title: '状态层级',
      titleEn: 'Tone levels',
      description: '六个语气（含主轴 accent 与信息 info 分离）；文字本身要能说明状态，不能只靠颜色。',
      descriptionEn: 'Six tones (separating accent from info); the text itself must convey the status, so color alone is not enough.',
      code: `<div>
  <StatusBadge tone="accent">青玉主轴</StatusBadge>
  <StatusBadge tone="neutral">草稿</StatusBadge>
  <StatusBadge tone="info">审核中</StatusBadge>
  <StatusBadge tone="success">已发布</StatusBadge>
  <StatusBadge tone="warning">待确认</StatusBadge>
  <StatusBadge tone="danger">失败</StatusBadge>
</div>`,
      preview: <StatusBadgeTones />,
    },
    {
      id: 'list',
      title: '列表中的状态',
      titleEn: 'Status in a list',
      description: '名称与状态分列，状态不抢主信息的层级。',
      descriptionEn: 'Name and status sit in separate columns, and status does not compete with the primary information hierarchy.',
      code: `<div>
  <div><span>发布检查清单</span><StatusBadge tone="success">已发布</StatusBadge></div>
  <div><span>接口规范</span><StatusBadge tone="info">审核中</StatusBadge></div>
  <div><span>迁移记录</span><StatusBadge tone="warning">待确认</StatusBadge></div>
</div>`,
      preview: <StatusBadgeList />,
    },
    {
      id: 'compare',
      title: '与 Tag 的分工',
      titleEn: 'Tag vs StatusBadge',
      description: 'Tag 表达分类，StatusBadge 表达状态。',
      descriptionEn: 'Tag expresses a category, and StatusBadge expresses status.',
      code: `<div>
  <Tag>文档</Tag>
  <StatusBadge tone="success">已发布</StatusBadge>
  <span>Tag 表达分类，StatusBadge 表达状态。</span>
</div>`,
      preview: <StatusBadgeCompare />,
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
  pagination: [
    {
      id: 'basic',
      title: '基础分页',
      titleEn: 'Basic pagination',
      description: '页码、页大小与跳页；pageCount 由调用方计算。',
      descriptionEn: 'Page numbers, page size, and jump; the caller computes pageCount.',
      code: `const [page, setPage] = useState(2);
const [pageSize, setPageSize] = useState(10);
const total = 42;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationBasic />,
    },
    {
      id: 'sizes',
      title: '每页条数',
      titleEn: 'Page size',
      description: 'pageSizeOptions 控制可选项；切换后回到第一页。',
      descriptionEn: 'pageSizeOptions controls the choices; changing the page size returns to the first page.',
      code: `const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(5);
const total = 42;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  pageSizeOptions={[5, 10, 20]} onPageChange={setPage}
  onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationSizes />,
    },
    {
      id: 'single',
      title: '单页',
      titleEn: 'Single page',
      description: '只有一页时隐藏页码与跳页，保留当前位置。',
      descriptionEn: 'With only one page, page numbers and jump are hidden and the current position is kept.',
      code: `<Pagination page={1} pageCount={1} pageSize={10} totalItems={8}
  onPageChange={() => {}} onPageSizeChange={() => {}} />`,
      preview: <PaginationSingle />,
    },
    {
      id: 'jump',
      title: '跳页与校验',
      titleEn: 'Jump and validation',
      description: '跳页输入按 Enter 提交；非法值提示 1–总页数之间的整数。',
      descriptionEn: 'The jump input submits on Enter; an invalid value prompts for an integer between 1 and the total pages.',
      code: `import { useState } from 'react';

const [page, setPage] = useState(1);
const [pageSize, setPageSize] = useState(10);
const total = 76;

<Pagination page={page} pageCount={Math.ceil(total / pageSize)} pageSize={pageSize} totalItems={total}
  onPageChange={setPage} onPageSizeChange={size => { setPageSize(size); setPage(1); }} />`,
      preview: <PaginationJump />,
    },
  ],
  'table-of-contents': [
    {
      id: 'basic',
      title: '基础目录',
      titleEn: 'Basic outline',
      description: 'currentId 标记当前章节；onNavigate 可拦截跳转。',
      descriptionEn: 'currentId marks the current section; onNavigate can intercept navigation.',
      code: `const [current, setCurrent] = useState('import');

<TableOfContents label="页内目录" currentId={current}
  onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API' },
  ]} />`,
      preview: <TocBasic />,
    },
    {
      id: 'levels',
      title: '层级',
      titleEn: 'Levels',
      description: 'level 控制缩进；当前项不只靠颜色。',
      descriptionEn: 'level controls indentation; the current item does not rely on color alone.',
      code: `<TableOfContents label="章节" currentId="api"
  onNavigate={(_, event) => event.preventDefault()} items={[
    { id: 'import', text: '导入' },
    { id: 'examples', text: '示例' },
    { id: 'api', text: 'API', level: 3 },
    { id: 'keyboard', text: '键盘与可访问性', level: 3 },
  ]} />`,
      preview: <TocLevels />,
    },
    {
      id: 'navigate',
      title: '当前项联动',
      titleEn: 'Current item sync',
      description: '点击后更新 currentId，用 aria-current 表达位置。',
      descriptionEn: 'Clicking updates currentId, and aria-current expresses the position.',
      code: `const [current, setCurrent] = useState('overview');

<TableOfContents label="目录" currentId={current}
  onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={[
    { id: 'overview', text: '概览' },
    { id: 'settings', text: '设置' },
  ]} />`,
      preview: <TocNavigate />,
    },
    {
      id: 'sections',
      title: '与页面分区联动',
      titleEn: 'Section sync',
      description: '目录与页面分区组合；currentId 由页面驱动，组件不监听滚动。',
      descriptionEn: 'The outline works with page sections; the page drives currentId, and the component does not listen to scrolling.',
      code: `import { useState } from 'react';

const [current, setCurrent] = useState('toc-overview');
const items = [
  { id: 'toc-overview', text: '概览' },
  { id: 'toc-settings', text: '设置' },
  { id: 'toc-history', text: '历史' },
];

<div>
  <TableOfContents label="页面章节" currentId={current}
    onNavigate={(id, event) => { event.preventDefault(); setCurrent(id); }} items={items} />
  <Section title="概览" id="toc-overview"><p>当前项由页面状态驱动，目录不监听滚动。</p></Section>
  <Section title="设置" id="toc-settings"><p>点击目录切换 currentId，aria-current 随更新。</p></Section>
  <Section title="历史" id="toc-history"><p>示例只更新目录状态，不改变站点路由。</p></Section>
  <p>当前：{current}</p>
</div>`,
      preview: <TocSections />,
    },
  ],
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
  table: [
    {
      id: 'basic',
      title: '基础表格',
      titleEn: 'Basic table',
      description: 'label 渲染为视觉隐藏的 caption；表头默认吸顶。',
      descriptionEn: 'label renders as a visually hidden caption; the header is sticky by default.',
      code: `<Table label="资源列表">
  <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
    <tr><td>接口规范</td><td>文档</td><td>审核中</td></tr>
  </tbody>
</Table>`,
      preview: <TableBasic />,
    },
    {
      id: 'no-sticky',
      title: '不吸顶',
      titleEn: 'Non-sticky header',
      description: '页面级滚动退化时关闭 stickyHeader。',
      descriptionEn: 'Turn off stickyHeader when page-level scrolling degrades the sticky behavior.',
      code: `<Table label="资源列表（不吸顶）" stickyHeader={false}>
  <thead><tr><th scope="col">名称</th><th scope="col">类型</th><th scope="col">状态</th></tr></thead>
  <tbody>
    <tr><td>迁移记录</td><td>文档</td><td>待确认</td></tr>
    <tr><td>发布检查清单</td><td>清单</td><td>已发布</td></tr>
  </tbody>
</Table>`,
      preview: <TableNoSticky />,
    },
    {
      id: 'long',
      title: '长内容',
      titleEn: 'Long content',
      description: '单元格长文本换行由内容决定，列宽由页面控制。',
      descriptionEn: 'Long cell text wraps based on content, and the page controls column widths.',
      code: `<Table label="长内容表格">
  <thead><tr><th scope="col">名称</th><th scope="col">说明</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td>这是一段较长的说明，用于检查单元格换行与行高。</td></tr>
    <tr><td>接口规范与迁移记录</td><td>第二行内容。</td></tr>
  </tbody>
</Table>`,
      preview: <TableLong />,
    },
    {
      id: 'actions',
      title: '行内状态与操作',
      titleEn: 'Row status and actions',
      description: '表格只负责结构；行内状态与操作由调用方组合，操作按钮保留独立可访问名称。',
      descriptionEn: 'The table handles structure only; the caller composes row status and actions, and action buttons keep independent accessible names.',
      code: `<Table label="资源操作列表">
  <thead><tr><th scope="col">资源</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
  <tbody>
    <tr><td>发布检查清单</td><td><StatusBadge tone="success">已发布</StatusBadge></td>
      <td><IconButton label="编辑发布检查清单" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
    <tr><td>接口规范</td><td><StatusBadge tone="warning">审核中</StatusBadge></td>
      <td><IconButton label="编辑接口规范" size="sm" variant="secondary"><Pencil size={14} /></IconButton></td></tr>
  </tbody>
</Table>`,
      preview: <TableActions />,
    },
    {
      id: 'sort-select',
      title: '列排序、多选行与组件级密度',
      titleEn: 'Sorting, row selection, and density',
      description: '组合 TableSortButton、TableSelectCheckbox（支持半选态）与 density 属性控制紧凑/常规密度。',
      descriptionEn: 'Compose TableSortButton, TableSelectCheckbox (with indeterminate state), and density for compact or standard rows.',
      code: `<Table label="可排序多选表格" density="compact" stickyHeader={false}>
  <thead>
    <tr>
      <th><TableSelectCheckbox checked={headerChecked} label="全选行" onCheckedChange={toggleAll} /></th>
      <th>模块</th>
      <th aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'}>
        <TableSortButton direction={sort} onSort={toggleSort}>条目数</TableSortButton>
      </th>
    </tr>
  </thead>
  <tbody>...</tbody>
</Table>`,
      preview: <TableSortSelect />,
    },
  ],
  breadcrumb: [
    {
      id: 'basic',
      title: '基础层级路径',
      titleEn: 'Basic hierarchy path',
      description: '末项默认标记 aria-current="page"，其余项提供 href 渲染为链接。',
      descriptionEn: 'The last item defaults to aria-current="page", while earlier entries with href render as links.',
      code: `<Breadcrumb items={[
  { label: '工作区', href: '#/overview' },
  { label: '组件目录', href: '#/catalog' },
  { label: 'Breadcrumb' },
]} />`,
      preview: <BreadcrumbBasic />,
    },
    {
      id: 'separator',
      title: '自定义分隔符',
      titleEn: 'Custom separator',
      description: 'separator 可替换为斜杠或其他符号，辅助技术自动忽略分隔节点。',
      descriptionEn: 'separator can be replaced with a slash or another symbol and stays hidden from assistive technology.',
      code: `<Breadcrumb separator="/" label="文档路径" items={[
  { label: '设计基础', href: '#/foundations' },
  { label: '组件规范', href: '#/catalog' },
  { label: '导航模式' },
]} />`,
      preview: <BreadcrumbSeparator />,
    },
    {
      id: 'interactive',
      title: '按钮回调导航',
      titleEn: 'Button callback navigation',
      description: '省略 href 并传入 onClick 时渲染为原生按钮，适合应用内状态切换。',
      descriptionEn: 'Omitting href and passing onClick renders a native button for in-app state navigation.',
      code: `<Breadcrumb label="交互路径" items={trail.map((label, index) => ({
  label,
  onClick: index < trail.length - 1 ? () => setTrail(trail.slice(0, index + 1)) : undefined,
}))} />`,
      preview: <BreadcrumbInteractive />,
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
  progress: [
    {
      id: 'basic',
      title: '确定态进度更新',
      titleEn: 'Determinate progress',
      description: 'value 驱动平滑过渡并同步更新 aria-valuenow。',
      descriptionEn: 'value drives smooth indicator transitions and keeps aria-valuenow synchronized.',
      code: `<Progress value={64} label="同步进度" />`,
      preview: <ProgressBasic />,
    },
    {
      id: 'tones',
      title: '语义色阶与高度档位',
      titleEn: 'Semantic tones and sizes',
      description: '支持 accent / success / warning / danger / info 五档语义与 sm / md / lg 轨道高度。',
      descriptionEn: 'Supports accent, success, warning, danger, and info tones across sm, md, and lg heights.',
      code: `<Progress value={80} tone="accent" size="sm" label="默认进度" />
<Progress value={100} tone="success" size="md" label="已完成" />
<Progress value={68} tone="warning" size="md" label="容量预警" />
<Progress value={92} tone="danger" size="lg" label="配额告警" />
<Progress value={45} tone="info" size="md" label="信息同步" />`,
      preview: <ProgressTones />,
    },
    {
      id: 'indeterminate',
      title: '不定态加载',
      titleEn: 'Indeterminate loading',
      description: '传入 value={null} 表达未知总时长的进行中状态；减少动效下保持静态指示。',
      descriptionEn: 'Pass value={null} when total duration is unknown; stays static under reduced motion.',
      code: `<Progress value={null} label="正在校验资源索引" />`,
      preview: <ProgressIndeterminate />,
    },
    {
      id: 'circle-dashboard',
      title: '环形与仪表盘形态',
      titleEn: 'Circle and dashboard variants',
      description: '通过 type="circle" / "dashboard" 切换环形与底部开口仪表盘进度，支持自定义 diameter 与 format。',
      descriptionEn: 'Use type="circle" or "dashboard" for circular ring and gauge progress with custom diameter and format.',
      code: `<Progress type="circle" value={76} label="构建完成度" />
<Progress type="dashboard" value={76} tone="info" diameter={108} label="系统健康度" />`,
      preview: <ProgressCircleDashboard />,
    },
  ],
  command: [
    {
      id: 'inline',
      title: '内嵌命令列表',
      titleEn: 'Inline command list',
      description: '支持分组、图标、快捷键提示、禁用项跳过与上下键 + Enter 激活。',
      descriptionEn: 'Supports groups, icons, shortcut badges, skipping disabled items, and Arrow + Enter activation.',
      code: `<Command items={commands} onSelect={item => runCommand(item)} />`,
      preview: <CommandInline />,
    },
    {
      id: 'dialog',
      title: '⌘K 快捷命令面板',
      titleEn: '⌘K command dialog',
      description: 'CommandDialog 在根部启用 enableShortcut 后全局监听 Cmd+K / Ctrl+K，关闭自动无滚动回焦。',
      descriptionEn: 'CommandDialog listens for Cmd+K / Ctrl+K when enableShortcut is enabled and returns focus without scrolling on close.',
      code: `const [open, setOpen] = useState(false);

<Button variant="secondary" onClick={() => setOpen(true)}>打开命令面板</Button>
<CommandDialog open={open} onOpenChange={setOpen} title="快捷命令" items={commands} />`,
      preview: <CommandPaletteDemo />,
    },
    {
      id: 'controlled',
      title: '受控查询与空态',
      titleEn: 'Controlled query and empty state',
      description: '通过 query / onQueryChange 外部接管筛选词，无结果时以 role="status" 播报空态。',
      descriptionEn: 'Control the search query with query and onQueryChange; empty results announce via role="status".',
      code: `const [query, setQuery] = useState('文档');

<Command items={commands} query={query} onQueryChange={setQuery} emptyText="没有找到相关命令" />`,
      preview: <CommandControlled />,
    },
  ],
  popconfirm: [
    {
      id: 'basic',
      title: '原地危险确认',
      titleEn: 'Inline danger confirmation',
      description: '在触发按钮旁轻量确认，Escape 或点击外部关闭并无滚动回焦。',
      descriptionEn: 'Confirms inline next to the trigger; Escape or outside click closes and returns focus without scrolling.',
      code: `<Popconfirm
  title="确认移除该草稿？"
  description="移除后仅影响当前本地浏览器缓存。"
  tone="danger"
  confirmLabel="移除"
  onConfirm={handleRemove}
  trigger={<Button variant="danger-soft" size="sm">移除草稿</Button>}
/>`,
      preview: <PopconfirmBasic />,
    },
    {
      id: 'async',
      title: '异步确认加载态',
      titleEn: 'Async confirmation loading',
      description: 'onConfirm 返回 Promise 时确认按钮自动进入 loading 并拦截关闭，完成后自动收起。',
      descriptionEn: 'Returning a Promise from onConfirm puts the confirm button in loading and blocks dismissal until settled.',
      code: `<Popconfirm
  title="发布到预览通道？"
  tone="info"
  confirmLabel="立即发布"
  onConfirm={async () => await publishPreview()}
  trigger={<Button size="sm" variant="secondary">异步发布</Button>}
/>`,
      preview: <PopconfirmAsync />,
    },
    {
      id: 'placement',
      title: '方位与对齐',
      titleEn: 'Placement and alignment',
      description: '通过 side 与 align 指定首选弹出方向。',
      descriptionEn: 'Configure preferred placement with side and align.',
      code: `<Popconfirm side="bottom" align="start" title="重置当前筛选条件？" trigger={<Button size="sm" variant="secondary">下方确认</Button>} />`,
      preview: <PopconfirmPlacement />,
    },
  ],
  'context-menu': [
    {
      id: 'basic',
      title: '右键菜单与危险项',
      titleEn: 'Context menu and danger items',
      description: '右键或 Shift+F10 唤起，复用 MenuItem 的图标、分隔线与危险操作语义。',
      descriptionEn: 'Opens on right-click or Shift+F10, reusing MenuItem icons, separators, and danger styling.',
      code: `<ContextMenu label="资源操作" items={[
  { id: 'copy', label: '复制链接', onSelect: copyLink },
  { id: 'delete', label: '删除项目', danger: true, separatorBefore: true, onSelect: removeItem },
]}>
  <Card tone="muted" padding="md">右键交互区</Card>
</ContextMenu>`,
      preview: <ContextMenuBasic />,
    },
    {
      id: 'links',
      title: '链接项与禁用跳过',
      titleEn: 'Link items and disabled skip',
      description: '提供 href 的菜单项渲染为链接，禁用项自动跳过键盘导航。',
      descriptionEn: 'Items with href render as links; disabled items are skipped during keyboard navigation.',
      code: `<ContextMenu items={[
  { id: 'catalog', label: '前往组件目录', href: '#/catalog' },
  { id: 'locked', label: '只读项（不可用）', disabled: true, separatorBefore: true },
]}>
  <Card padding="sm">右键体验</Card>
</ContextMenu>`,
      preview: <ContextMenuLinks />,
    },
    {
      id: 'disabled',
      title: '禁用状态',
      titleEn: 'Disabled state',
      description: 'disabled 为 true 时保留浏览器原生右键菜单。',
      descriptionEn: 'Setting disabled keeps the browser default context menu.',
      code: `<ContextMenu disabled items={items}>
  <Card tone="muted" padding="sm">已禁用右键菜单</Card>
</ContextMenu>`,
      preview: <ContextMenuDisabled />,
    },
  ],
  'hover-card': [
    {
      id: 'basic',
      title: '链接悬停预览',
      titleEn: 'Link hover preview',
      description: '鼠标悬停或键盘聚焦触发器后展开富内容卡片，不替代主要交互入口。',
      descriptionEn: 'Shows rich preview content after hover or focus on the trigger without replacing primary navigation.',
      code: `<HoverCard trigger={<a className="text-link" href="#/components/hover-card">@radish-ui/react</a>}>
  <strong>RadishUI React</strong>
  <p>零外部图标强依赖、完整键盘导航与主题预设体系。</p>
</HoverCard>`,
      preview: <HoverCardBasic />,
    },
    {
      id: 'placement',
      title: '方位与对齐',
      titleEn: 'Placement and alignment',
      description: '通过 side 与 align 控制弹出方向并自动进行视口碰撞翻转。',
      descriptionEn: 'Control placement via side and align with automatic viewport collision flipping.',
      code: `<HoverCard side="top" align="start" trigger={<Button variant="ghost" size="sm">上方预览</Button>}>
  优先在触发器上方展开。
</HoverCard>`,
      preview: <HoverCardPlacement />,
    },
    {
      id: 'delay',
      title: '自定义延迟与无箭头',
      titleEn: 'Custom delay without arrow',
      description: '调大 openDelay 减少鼠标快速掠过时的误弹出，可关闭箭头。',
      descriptionEn: 'Increase openDelay to avoid accidental opens on quick pointer passes; arrow can be hidden.',
      code: `<HoverCard openDelay={500} closeDelay={250} arrow={false} trigger={<Button variant="secondary" size="sm">500ms 延迟触发</Button>}>
  提高 openDelay 可避免误触发。
</HoverCard>`,
      preview: <HoverCardDelay />,
    },
  ],
  spin: [
    {
      id: 'basic',
      title: '独立尺寸与提示',
      titleEn: 'Standalone sizes and tip',
      description: '提供 sm / md / lg 三档圆环尺寸与可选提示文案。',
      descriptionEn: 'Provides sm, md, and lg ring sizes with an optional tip label.',
      code: `<Spin size="sm" />
<Spin size="md" />
<Spin size="lg" tip="加载中…" />`,
      preview: <SpinBasic />,
    },
    {
      id: 'container',
      title: '容器级遮罩加载',
      titleEn: 'Container overlay loading',
      description: '包裹内容区域时渲染半透明柔化遮罩并设置 aria-busy，禁用底层指针点击。',
      descriptionEn: 'Wraps a region with a translucent overlay, sets aria-busy, and blocks pointer events underneath.',
      code: `<Spin spinning={loading} tip="正在同步令牌…">
  <Card padding="md">...</Card>
</Spin>`,
      preview: <SpinContainer />,
    },
    {
      id: 'delay',
      title: '延迟防闪烁',
      titleEn: 'Anti-flicker delay',
      description: '设置 delay（毫秒）使快速完成的请求不出现短暂闪屏。',
      descriptionEn: 'Set delay in milliseconds so fast requests do not flash a spinner.',
      code: `<Spin spinning={loading} delay={300} tip="等待响应…">
  <Card tone="muted" padding="sm">内容区域</Card>
</Spin>`,
      preview: <SpinDelay />,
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
  calendar: [
    {
      id: 'basic',
      title: '基础日历与月/年/十年切换',
      titleEn: 'Basic calendar with view switching',
      description: '点击头部年月可在月视图、12 月年视图与十年视图间无缝切换，支持键盘网格导航。',
      descriptionEn: 'Click the header to switch across day, month, and decade views with full grid keyboard navigation.',
      code: `<Calendar value={date} onValueChange={setDate} label="发布日历" />`,
      preview: <CalendarBasic />,
    },
    {
      id: 'disabled',
      title: '日期范围与禁用规则',
      titleEn: 'Date bounds and disabled predicate',
      description: '通过 minDate / maxDate 与 disabledDate 灵活屏蔽周末或区间外日期。',
      descriptionEn: 'Combine minDate, maxDate, and disabledDate to disable weekends or out-of-range days.',
      code: `<Calendar value={date} onValueChange={setDate} minDate="2026-12-10" maxDate="2026-12-28" disabledDate={isWeekend} />`,
      preview: <CalendarDisabled />,
    },
    {
      id: 'locale',
      title: '跟随 ConfigProvider 与周日起始',
      titleEn: 'ConfigProvider locale and Sunday start',
      description: '纯原生 Intl 自动按 ConfigProvider 语言切换月份与星期名，支持 weekStartsOn={0}。',
      descriptionEn: 'Native Intl adapts month and weekday names to ConfigProvider locale and supports weekStartsOn={0}.',
      code: `<ConfigProvider locale={enUS}>
  <Calendar value={date} onValueChange={setDate} weekStartsOn={0} />
</ConfigProvider>`,
      preview: <CalendarLocale />,
    },
  ],
  'date-picker': [
    {
      id: 'basic',
      title: '受控单日选择',
      titleEn: 'Controlled single date',
      description: '采用无时区漂移的 ISO 字符串 YYYY-MM-DD，支持一键清空与 FormField 自动关联。',
      descriptionEn: 'Uses timezone-safe ISO YYYY-MM-DD strings with one-click clear and automatic FormField binding.',
      code: `<FormField label="计划发布日">
  <DatePicker value={date} onValueChange={setDate} />
</FormField>`,
      preview: <DatePickerBasic />,
    },
    {
      id: 'formatted',
      title: '自定义展示与日期限制',
      titleEn: 'Custom formatting and bounds',
      description: '通过 formatDate 与 Intl.DateTimeFormat 自定义触发器文案，并约束可选起止日期。',
      descriptionEn: 'Customize trigger text via formatDate and Intl.DateTimeFormat while constraining minDate / maxDate.',
      code: `<DatePicker value={date} onValueChange={setDate} minDate="2026-12-01" maxDate="2026-12-31" formatDate={formatLocal} />`,
      preview: <DatePickerFormatted />,
    },
    {
      id: 'states',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled',
      description: '与其他表单控件共享 outline / filled 表面与禁用状态。',
      descriptionEn: 'Shares outline / filled surfaces and disabled states with other field controls.',
      code: `<DatePicker surface="filled" defaultValue="2026-12-25" />
<DatePicker disabled defaultValue="2026-12-23" />`,
      preview: <DatePickerStates />,
    },
  ],
  'date-range-picker': [
    {
      id: 'basic',
      title: '双月联动区间选择',
      titleEn: 'Dual-month range selection',
      description: '悬停实时预览连续区间带，自动按早到晚排序提交；窄屏自动收敛为单月视图。',
      descriptionEn: 'Shows continuous hover range highlights, sorts endpoints chronologically, and adapts to a single month on narrow screens.',
      code: `<FormField label="统计周期">
  <DateRangePicker value={range} onValueChange={setRange} />
</FormField>`,
      preview: <DateRangePickerBasic />,
    },
    {
      id: 'presets',
      title: '快捷区间预设',
      titleEn: 'Range presets',
      description: '传入 presets 在桌面端左侧、移动端顶部呈现常用快捷时间段。',
      descriptionEn: 'Pass presets to render quick shortcuts beside desktop calendars or wrapped above on mobile.',
      code: `<DateRangePicker value={range} onValueChange={setRange} presets={rangePresets} />`,
      preview: <DateRangePickerPresets />,
    },
    {
      id: 'bounds',
      title: '表面样式与日期边界',
      titleEn: 'Filled surface and date bounds',
      description: '支持 filled 表面与 minDate / maxDate / disabledDate 规则。',
      descriptionEn: 'Supports filled surface alongside minDate, maxDate, and disabledDate rules.',
      code: `<DateRangePicker surface="filled" value={range} onValueChange={setRange} minDate="2026-12-01" maxDate="2026-12-31" />`,
      preview: <DateRangePickerBounds />,
    },
  ],
  'time-picker': [
    {
      id: 'basic',
      title: '基础时分选择',
      titleEn: 'Basic hour and minute picker',
      description: '默认 24 小时制 HH:mm，支持点击、方向键循环步进与「此刻」快捷填充。',
      descriptionEn: 'Defaults to 24-hour HH:mm with click, looping arrow-key stepping, and a quick Now shortcut.',
      code: `<FormField label="每日构建时间">
  <TimePicker value={time} onValueChange={setTime} />
</FormField>`,
      preview: <TimePickerBasic />,
    },
    {
      id: 'seconds',
      title: '显示秒列与步进粒度',
      titleEn: 'Seconds column and step granularity',
      description: '开启 showSeconds 并配置 minuteStep / secondStep 裁剪可选时间粒度。',
      descriptionEn: 'Enable showSeconds and configure minuteStep / secondStep to control selectable granularity.',
      code: `<TimePicker value={time} onValueChange={setTime} showSeconds minuteStep={5} secondStep={15} />`,
      preview: <TimePickerSeconds />,
    },
    {
      id: 'states',
      title: '填充表面与禁用',
      titleEn: 'Filled surface and disabled',
      description: '支持 filled 表面、自定义步进与禁用态。',
      descriptionEn: 'Supports filled surface, custom stepping, and disabled states.',
      code: `<TimePicker surface="filled" minuteStep={15} defaultValue="10:00" />
<TimePicker disabled defaultValue="18:00" />`,
      preview: <TimePickerStates />,
    },
  ],
  tree: [
    {
      id: 'basic',
      title: '基础目录树与键盘导航',
      titleEn: 'Basic tree and keyboard navigation',
      description: '支持展开/收起、节点选中与方向键 / Home / End 完整树形导航。',
      descriptionEn: 'Supports expand/collapse, node selection, and full arrow / Home / End tree keyboard navigation.',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll selectedKeys={selected} onSelectedKeysChange={setSelected} label="仓库目录树" />`,
      preview: <TreeBasic />,
    },
    {
      id: 'checkable',
      title: '级联勾选与半选联动',
      titleEn: 'Cascaded checking and indeterminate',
      description: '开启 checkable 后父子节点自动级联勾选并计算半选父节点（支持 checkStrictly 解除联动）。',
      descriptionEn: 'checkable computes cascaded parent/child checks and half-checked ancestors automatically (or decouples with checkStrictly).',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll checkable checkedKeys={checked} onCheckedKeysChange={handleCheck} />`,
      preview: <TreeCheckable />,
    },
    {
      id: 'searchable',
      title: '内置搜索过滤与高亮',
      titleEn: 'Built-in search filtering and highlighting',
      description: '输入关键词自动保留命中节点与祖先路径，并高亮匹配文本片段。',
      descriptionEn: 'Typing filters matched nodes with their ancestor chains and highlights matching text.',
      code: `<Tree nodes={repoTreeNodes} defaultExpandAll searchable label="可搜索目录树" />`,
      preview: <TreeSearchable />,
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
  'data-table': [
    {
      id: 'engine',
      title: '排序、表头筛选、多选与固定列',
      titleEn: 'Sorting, column filters, selection, and fixed columns',
      description: '声明式列配置一键开启客户端排序、表头复选筛选、行多选半选以及横向滚动时的左右固定列。',
      descriptionEn: 'Declarative columns provide sorting, filter popovers, row selection, and sticky left/right columns during horizontal scroll.',
      code: `<DataTable label="组件模块数据表" rowKey="id" data={packageRows} columns={packageColumns} scrollX={540} rowSelection={rowSelection} />`,
      preview: <DataTableEngineDemo />,
    },
    {
      id: 'expand-tree',
      title: '可展开行与树形子行',
      titleEn: 'Expandable rows and tree data',
      description: '支持 expandable 详情面板以及自动识别 children 嵌套数组渲染缩进树形行。',
      descriptionEn: 'Supports expandable detail rows alongside automatic indented tree rows for nested children arrays.',
      code: `<DataTable label="可展开与树形数据表" rowKey="id" data={treeTableRows} density="compact" columns={cols} expandable={{ expandedRowRender }} />`,
      preview: <DataTableExpandTreeDemo />,
    },
    {
      id: 'states',
      title: '内置空态与加载遮罩',
      titleEn: 'Built-in empty and loading states',
      description: '无缝集成 Spin 加载遮罩与 Empty 空数据提示。',
      descriptionEn: 'Integrates Spin loading overlays and Empty placeholders out of the box.',
      code: `<DataTable label="状态演示表格" rowKey="id" loading={loading} data={rows} columns={cols} emptyText="当前筛选条件下暂无模块记录" />`,
      preview: <DataTableStatesDemo />,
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
  steps: [
    {
      id: 'basic',
      title: '水平步骤与点击跳转',
      titleEn: 'Horizontal interactive steps',
      description: '支持状态自动推导、点击切换步骤与 640px 以下窄屏自动纵向折叠。',
      descriptionEn: 'Derives wait/process/finish states automatically, supports click navigation, and stacks vertically below 640px.',
      code: `<Steps items={releaseSteps} current={current} onStepClick={setCurrent} label="发布流程" />`,
      preview: <StepsBasic />,
    },
    {
      id: 'vertical',
      title: '垂直步骤与错误态',
      titleEn: 'Vertical steps with error status',
      description: 'orientation="vertical" 适合长说明流程，status="error" 突出当前阻塞步骤。',
      descriptionEn: 'orientation="vertical" fits detailed descriptions, and status="error" highlights a failing step.',
      code: `<Steps orientation="vertical" current={2} status="error" items={items} />`,
      preview: <StepsVerticalError />,
    },
    {
      id: 'dot',
      title: '极简点状步骤条',
      titleEn: 'Minimalist dot steps',
      description: 'variant="dot" 用轻量化圆点表达节点进度。',
      descriptionEn: 'variant="dot" renders compact dot indicators for lighter workflows.',
      code: `<Steps variant="dot" current={2} items={releaseSteps} />`,
      preview: <StepsDot />,
    },
  ],
  'nav-menu': [
    {
      id: 'basic',
      title: '多级可展开侧栏菜单',
      titleEn: 'Multi-level collapsible sidebar menu',
      description: '支持嵌套子菜单、前置图标、角标与禁用项，选中项标记 aria-current="page"。',
      descriptionEn: 'Supports nested submenus, leading icons, badges, disabled items, and aria-current="page".',
      code: `<NavMenu items={sampleNavItems} selectedKey={selected} defaultOpenKeys={['components']} onSelect={setSelected} />`,
      preview: <NavMenuBasic />,
    },
    {
      id: 'collapsed',
      title: '收起态图标轨与悬浮子菜单',
      titleEn: 'Collapsed icon rail with popover submenus',
      description: 'collapsed={true} 收窄为 52px 图标轨，点击分组图标以浮层展示子菜单。',
      descriptionEn: 'collapsed={true} narrows to a 52px icon rail where group triggers open submenu popovers.',
      code: `<NavMenu items={sampleNavItems} collapsed={collapsed} selectedKey={selected} onSelect={setSelected} />`,
      preview: <NavMenuCollapsed />,
    },
    {
      id: 'links',
      title: '原生链接导航项',
      titleEn: 'Native link navigation items',
      description: '为菜单项提供 href 时直接渲染原生 a 标签，保持浏览器右键与新标签打开行为。',
      descriptionEn: 'Passing href renders native anchor links preserving standard browser navigation.',
      code: `<NavMenu defaultSelectedKey="catalog" items={linkItems} />`,
      preview: <NavMenuLinks />,
    },
  ],
  timeline: [
    {
      id: 'basic',
      title: '里程碑时间轴',
      titleEn: 'Milestone timeline',
      description: '按时间顺序列出事件节点，支持六档语义节点色与补充说明。',
      descriptionEn: 'Lists chronological events with six semantic dot tones and supporting descriptions.',
      code: `<Timeline items={timelineEntries} label="里程碑时间轴" />`,
      preview: <TimelineBasic />,
    },
    {
      id: 'pending',
      title: '倒序与进行中节点',
      titleEn: 'Reverse order and pending node',
      description: '通过 reverse 翻转排序，pending 在末尾追加带微动旋转指示的进行中节点。',
      descriptionEn: 'Use reverse to flip chronological order and pending to append an in-progress node.',
      code: `<Timeline items={timelineEntries} reverse={reverse} pending="验收进行中…" />`,
      preview: <TimelinePending />,
    },
    {
      id: 'custom-dot',
      title: '自定义节点图标',
      titleEn: 'Custom node icons',
      description: '通过 dot 传入任意图标替换默认圆点。',
      descriptionEn: 'Supply any icon via dot to replace the default timeline circle.',
      code: `<Timeline items={[{ time: '10:00', title: '合并代码审查', tone: 'success', dot: <ListChecks size={15} /> }]} />`,
      preview: <TimelineCustomDot />,
    },
  ],
  statistic: [
    {
      id: 'basic',
      title: '指标卡与趋势胶囊',
      titleEn: 'Metric cards and trend pills',
      description: '等宽数字与趋势涨跌胶囊组合呈现核心指标。',
      descriptionEn: 'Combines tabular numerals with directional trend pills for KPI cards.',
      code: `<Statistic title="共享组件条目" value={70} trend="up" trendValue="+20" />`,
      preview: <StatisticBasic />,
    },
    {
      id: 'affixes',
      title: '千分位格式化与前后缀',
      titleEn: 'Locale grouping and affixes',
      description: '数值自动按当前语言分节格式化，支持 precision、prefix 与 suffix。',
      descriptionEn: 'Formats numbers with locale grouping alongside precision, prefix, and suffix.',
      code: `<Statistic title="月度活跃请求" value={1284920} prefix="#" trend="up" trendValue="+14.2%" />`,
      preview: <StatisticAffixes />,
    },
    {
      id: 'loading',
      title: '加载骨架占位',
      titleEn: 'Loading skeleton state',
      description: 'loading={true} 自动切换为等高骨架占位避免布局抖动。',
      descriptionEn: 'loading={true} renders a matching Skeleton placeholder to prevent layout shift.',
      code: `<Statistic title="已生成双语 API 行" value={842} loading={loading} />`,
      preview: <StatisticLoading />,
    },
  ],
  result: [
    {
      id: 'success',
      title: '成功结果页',
      titleEn: 'Success result view',
      description: '展示操作成功反馈、副标题与主次操作按钮组。',
      descriptionEn: 'Displays a success confirmation with subtitle and primary/secondary actions.',
      code: `<Result status="success" title="组件包构建与验证已通过" subTitle="全部静态检查与单测均已绿灯。" extra={<Button>查看变更</Button>} />`,
      preview: <ResultSuccess />,
    },
    {
      id: 'http',
      title: 'HTTP 状态码（404 / 403 / 500）',
      titleEn: 'HTTP status pages (404 / 403 / 500)',
      description: '内置 404 / 403 / 500 等宽状态徽章，适合路由空页与权限拦截。',
      descriptionEn: 'Includes monospace 404, 403, and 500 status emblems for routing and access errors.',
      code: `<Result status="404" title="未找到请求的页面" subTitle="请检查路由地址或使用 ⌘K 搜索。" extra={<Button variant="secondary">回到概览</Button>} />`,
      preview: <ResultHttp />,
    },
    {
      id: 'details',
      title: '错误结果与明细区块',
      titleEn: 'Error result with detail content',
      description: '通过 children 在操作区下方承载失败项明细清单。',
      descriptionEn: 'Pass children to display a structured error detail list below actions.',
      code: `<Result status="error" title="校验未通过" extra={<Button variant="danger">重新检查</Button>}>...</Result>`,
      preview: <ResultErrorDetails />,
    },
  ],
  image: [
    {
      id: 'basic',
      title: '图片与内置预览灯箱',
      titleEn: 'Image with built-in lightbox',
      description: '点击图片打开全屏灯箱，支持放大/缩小、顺逆时针旋转与 Escape 无滚动回焦。',
      descriptionEn: 'Click to open the full-screen lightbox supporting zoom, rotation, and scroll-safe Escape return.',
      code: `<Image src={coverUrl} alt="RadishUI 渐变展示卡片" width={280} height={158} />`,
      preview: <ImageBasic />,
    },
    {
      id: 'fallback',
      title: '加载失败回退与静态模式',
      titleEn: 'Error fallback and non-preview mode',
      description: '图片加载失败时优雅降级显示替代文本或自定义 fallback，preview={false} 关闭灯箱。',
      descriptionEn: 'Renders alt text or custom fallback on load failure; preview={false} disables lightbox.',
      code: `<Image src="invalid://broken-image" alt="资源封面加载失败" width={200} height={120} />
<Image src={coverUrl} alt="静态图" width={200} height={120} preview={false} />`,
      preview: <ImageFallback />,
    },
    {
      id: 'fit',
      title: '对象裁剪模式',
      titleEn: 'Object-fit modes',
      description: '通过 fit="cover" / "contain" 控制图片在固定容器内的裁剪或完整展示方式。',
      descriptionEn: 'Control cropping or full containment inside fixed dimensions via fit="cover" or "contain".',
      code: `<Image src={coverUrl} alt="cover" width={160} height={110} fit="cover" />
<Image src={coverUrl} alt="contain" width={160} height={110} fit="contain" />`,
      preview: <ImageFit />,
    },
  ],
  typography: [
    {
      id: 'headings',
      title: '标题层级与段落',
      titleEn: 'Heading levels and paragraphs',
      description: 'Typography.Title 渲染语义化 h1–h5，搭配 Typography.Paragraph 保持一致排版节奏。',
      descriptionEn: 'Typography.Title renders native h1–h5 headings paired with Typography.Paragraph for consistent rhythm.',
      code: `<Typography.Title level={2}>RadishUI 语义排版体系</Typography.Title>
<Typography.Paragraph tone="secondary">统一字号、行高与语义色调。</Typography.Paragraph>`,
      preview: <TypographyHeadings />,
    },
    {
      id: 'copyable',
      title: '行内样式与一键复制',
      titleEn: 'Inline decorations and copyable text',
      description: '支持 code、strong、del、underline、语义色调以及带成功反馈的 copyable 复制按钮。',
      descriptionEn: 'Supports code, strong, del, underline, semantic tones, and one-click copyable feedback.',
      code: `<Typography.Text code copyable>npm run check:repo</Typography.Text>
<Typography.Text tone="success">状态通过</Typography.Text>`,
      preview: <TypographyCopyable />,
    },
    {
      id: 'ellipsis',
      title: '多行截断',
      titleEn: 'Multi-line ellipsis',
      description: 'ellipsis 传 true 为单行截断，传数字按指定行数收束省略号。',
      descriptionEn: 'Pass true for single-line truncation or a number to clamp to N lines.',
      code: `<Typography.Paragraph ellipsis={2} tone="secondary">超过两行的长说明文本将自动截断…</Typography.Paragraph>`,
      preview: <TypographyEllipsis />,
    },
  ],
};
