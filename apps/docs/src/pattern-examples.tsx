import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  Badge, Button, Card, Checkbox, ConfirmDialog, DataTable, DateRangePicker, DescriptionList,
  Dialog, Drawer, Empty, Form, FormField, InlineAlert, Input, InputNumber, Popconfirm, RadioGroup,
  Result, Select, Skeleton, Spin, StatusBadge, Steps, Switch, Table, Tabs, TabsContent, TabsList,
  Tag, TagInput, Textarea, ToggleGroup, Upload, type DataTableColumn, type DateRange,
  type UploadFile,
} from '@radishintelligence/radish-ui-react';
import { Search } from 'lucide-react';
import { AiAgentWorkspacePreview } from './pattern-agent-preview';
import type { PatternId } from './pattern-catalog';

export interface PatternExample {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  code: string;
  preview: ReactNode;
}

const resourceRows = [
  { name: '发布检查清单', kind: '清单', status: 'ready', statusLabel: '已发布', tone: 'success', summary: '发布前的检查项与负责人。', tags: ['发布', '检查'] },
  { name: '接口规范', kind: '文档', status: 'draft', statusLabel: '草稿', tone: 'neutral', summary: '组件 API 与事件约定。', tags: ['接口'] },
  { name: '迁移记录', kind: '规范', status: 'ready', statusLabel: '已发布', tone: 'success', summary: '版本迁移与回滚步骤。', tags: ['迁移'] },
] as const;

function ResourceBrowserExample() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<(typeof resourceRows)[number] | null>(null);
  const visible = resourceRows.filter(row => (status === 'all' || row.status === status)
    && `${row.name} ${row.summary}`.toLowerCase().includes(query.trim().toLowerCase()));
  const clear = () => { setQuery(''); setStatus('all'); };
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Input aria-label="搜索资源" placeholder="搜索资源" value={query} onChange={event => setQuery(event.target.value)} />
      <Select label="状态筛选" size="sm" value={status} onValueChange={setStatus} options={[
        { value: 'all', label: '全部状态' },
        { value: 'ready', label: '已发布' },
        { value: 'draft', label: '草稿' },
      ]} />
    </div>
    {visible.length === 0 ? <Empty icon={<Search aria-hidden="true" />} title="没有匹配的资源" description="调整筛选条件后重试。"
      action={<Button variant="secondary" onClick={clear}>清除筛选</Button>} /> : <Table label="资源列表">
      <thead><tr><th scope="col">资源</th><th scope="col">类型</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
      <tbody>{visible.map(row => <tr key={row.name}>
        <td>{row.name}</td><td>{row.kind}</td>
        <td><StatusBadge tone={row.tone}>{row.statusLabel}</StatusBadge></td>
        <td><Button size="sm" variant="secondary" onClick={() => setSelected(row)}>查看</Button></td>
      </tr>)}</tbody>
    </Table>}
    <Drawer open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}
      title={selected?.name ?? '资源详情'} footer={<Button onClick={() => setSelected(null)}>关闭</Button>}>
      {selected && <DescriptionList items={[
        { label: '类型', value: selected.kind },
        { label: '状态', value: <StatusBadge tone={selected.tone}>{selected.statusLabel}</StatusBadge> },
        { label: '说明', value: selected.summary },
        { label: '标签', value: <div className="doc-example-row">{selected.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}</div> },
      ]} />}
    </Drawer>
  </div>;
}

interface SettingsDraft { density: string; notifications: boolean; pageSize: number }

function SettingsFormExample() {
  const [draft, setDraft] = useState<SettingsDraft>({ density: 'standard', notifications: true, pageSize: 20 });
  const [saved, setSaved] = useState<SettingsDraft>(draft);
  const [error, setError] = useState('');
  const dirty = draft.density !== saved.density || draft.notifications !== saved.notifications || draft.pageSize !== saved.pageSize;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.pageSize < 5 || draft.pageSize > 50) { setError('每页条数需在 5–50 之间。'); return; }
    setError('');
    setSaved({ ...draft });
  }
  return <form className="doc-example-stack" onSubmit={submit} noValidate>
    <Tabs defaultValue="appearance">
      <TabsList label="设置分区" items={[{ value: 'appearance', label: '外观' }, { value: 'reading', label: '阅读' }]} />
      <TabsContent value="appearance"><div className="doc-example-stack">
        <FormField label="界面密度">
          <RadioGroup value={draft.density} onValueChange={density => setDraft({ ...draft, density })} options={[
            { value: 'compact', label: '紧凑' },
            { value: 'standard', label: '标准' },
            { value: 'spacious', label: '宽松' },
          ]} />
        </FormField>
        <FormField label="通知">
          <Switch id="pattern-settings-notifications" checked={draft.notifications}
            onCheckedChange={notifications => setDraft({ ...draft, notifications })} />
        </FormField>
      </div></TabsContent>
      <TabsContent value="reading">
        <FormField label="资源库每页条数">
          <InputNumber value={draft.pageSize} min={5} max={50} step={5}
            onValueChange={pageSize => setDraft({ ...draft, pageSize: pageSize ?? 20 })} />
        </FormField>
      </TabsContent>
    </Tabs>
    {error && <InlineAlert tone="danger" title="无法保存">{error}</InlineAlert>}
    <div className="doc-example-row">
      <span role="status" aria-live="polite">{dirty ? '有未保存的更改' : '所有更改已保存'}</span>
      <Button type="submit" disabled={!dirty}>保存</Button>
    </div>
  </form>;
}

function CreateResourceDialogExample() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('document');
  const [summary, setSummary] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [draftTag, setDraftTag] = useState('');
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [again, setAgain] = useState(false);
  const [errors, setErrors] = useState({ name: '', tags: '', files: '' });
  const [created, setCreated] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  function addTag() {
    const tag = draftTag.trim();
    if (!tag) return;
    if (tags.includes(tag)) { setDraftTag(''); return; }
    if (tags.length >= 3) { setErrors(current => ({ ...current, tags: '最多 3 个标签。' })); return; }
    setTags(current => [...current, tag]);
    setDraftTag('');
    setErrors(current => ({ ...current, tags: '' }));
  }
  function addFiles(selected: readonly File[]) {
    if (files.length + selected.length > 2) { setErrors(current => ({ ...current, files: '最多 2 个附件。' })); return; }
    setFiles(current => [...current, ...selected.map(file => ({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type }))]);
    setErrors(current => ({ ...current, files: '' }));
  }
  function validate() {
    const next = {
      name: name.trim() ? '' : '请输入资源名称。',
      tags: tags.length > 3 ? '最多 3 个标签。' : '',
      files: files.length > 2 ? '最多 2 个附件。' : '',
    };
    setErrors(next);
    return { 'pattern-create-name': next.name, 'pattern-create-tags': next.tags, 'pattern-create-files': next.files };
  }
  function reset() {
    setName(''); setKind('document'); setSummary(''); setTags([]); setDraftTag(''); setFiles([]); setErrors({ name: '', tags: '', files: '' });
  }
  function submit() {
    setCreated(name.trim());
    if (again) reset(); else setOpen(false);
  }
  return <div className="doc-example-stack">
    <div className="doc-example-row"><Button onClick={() => { setCreated(''); setOpen(true); }}>新建资源</Button></div>
    {created && <InlineAlert tone="success" title="已创建">{created}</InlineAlert>}
    <Dialog open={open} onOpenChange={setOpen} title="新建资源"
      initialFocusRef={nameRef} footer={<>
        <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
        <Button type="submit" form="pattern-create-form">创建</Button>
      </>}>
      <Form id="pattern-create-form" validate={validate} onValidSubmit={submit}>
        <FormField id="pattern-create-name" label="资源名称" required error={errors.name}>
          <Input ref={nameRef} value={name} onChange={event => { setName(event.target.value); setErrors(current => ({ ...current, name: '' })); }} />
        </FormField>
        <FormField label="资源类型">
          <Select value={kind} onValueChange={setKind} options={[
            { value: 'document', label: '文档' },
            { value: 'spec', label: '规范' },
            { value: 'checklist', label: '清单' },
          ]} />
        </FormField>
        <FormField label="资源说明">
          <Textarea rows={3} value={summary} onChange={event => setSummary(event.target.value)} />
        </FormField>
        <FormField id="pattern-create-tags" label="标签" hint="最多 3 个；Enter 添加。" error={errors.tags}>
          <TagInput value={tags} onValueChange={setTags} draft={draftTag} onDraftChange={setDraftTag}
            onAdd={addTag} addLabel="添加" removeLabel={tag => `移除标签 ${tag}`} />
        </FormField>
        <FormField id="pattern-create-files" label="附件" hint="最多 2 个 .md / .txt / .pdf 文件。" error={errors.files}>
          <Upload files={files} onFilesSelected={addFiles}
            onRemove={file => setFiles(current => current.filter(item => item.id !== file.id))}
            removeLabel={file => `移除附件 ${file.name}`} prompt="拖入文件，或点击选择" accept=".md,.txt,.pdf" />
        </FormField>
        <Checkbox checked={again} onChange={event => setAgain(event.target.checked)}>创建后继续新建</Checkbox>
      </Form>
    </Dialog>
  </div>;
}

function DestructiveConfirmationExample() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button variant="danger" onClick={() => { setResult(''); setOpen(true); }}>删除资源</Button>
    </div>
    {result && <InlineAlert tone="success" title="操作已完成">{result}</InlineAlert>}
    <ConfirmDialog open={open} onOpenChange={setOpen} title="删除资源" description="删除后不可恢复。"
      confirmLabel="删除" cancelLabel="取消" tone="danger"
      onConfirm={() => { setOpen(false); setResult('发布检查清单已删除。'); }}>
      <p>“发布检查清单”将被永久删除。</p>
    </ConfirmDialog>
  </div>;
}

type AsyncViewState = 'loading' | 'ready' | 'empty' | 'error' | 'not-found';

function AsyncStateRecoveryExample() {
  const [view, setView] = useState<AsyncViewState>('loading');
  const [notice, setNotice] = useState('');

  return <div className="doc-example-stack">
    <ToggleGroup
      label="切换页面状态"
      size="sm"
      value={view}
      onValueChange={next => { if (next) { setView(next as AsyncViewState); setNotice(''); } }}
      items={[
        { value: 'loading', label: '加载中' },
        { value: 'ready', label: '已载入' },
        { value: 'empty', label: '空数据' },
        { value: 'error', label: '读取失败' },
        { value: 'not-found', label: '404 缺失' },
      ]}
    />
    {notice && <InlineAlert tone="success">{notice}</InlineAlert>}
    <Card tone="muted" padding="md">
      {view === 'loading' && <div className="doc-example-stack" role="status" aria-busy="true">
        <Spin tip="正在读取本地资源…" />
        <Skeleton width="72%" height={14} />
        <Skeleton width="100%" height={14} />
      </div>}
      {view === 'ready' && <DescriptionList items={[
        { label: '当前状态', value: <Badge tone="success" text="已就绪" /> },
        { label: '记录数', value: '12 项共享资源' },
      ]} />}
      {view === 'empty' && <Empty
        icon={<Search aria-hidden="true" />}
        title="还没有资源"
        action={<Button size="sm" variant="secondary" onClick={() => { setView('ready'); setNotice('已载入示例资源。'); }}>载入示例</Button>}
      />}
      {view === 'error' && <Result
        status="error"
        title="资源未能载入"
        subTitle="本地存储数据格式无效，可重试读取或恢复默认数据。"
        extra={<>
          <Button size="sm" variant="secondary" onClick={() => setView('loading')}>重试</Button>
          <Button size="sm" onClick={() => { setView('ready'); setNotice('已恢复演示数据。'); }}>恢复演示数据</Button>
        </>}
      />}
      {view === 'not-found' && <Result
        status="404"
        title="资源不存在或未能读取"
        extra={<Button size="sm" variant="secondary" onClick={() => setView('ready')}>返回列表</Button>}
      />}
    </Card>
  </div>;
}

function InlineDraftSafeguardExample() {
  const defaults = { pageSize: 20, notifications: true };
  const [draft, setDraft] = useState(defaults);
  const [saved, setSaved] = useState(defaults);
  const dirty = draft.pageSize !== saved.pageSize || draft.notifications !== saved.notifications;

  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Badge tone={dirty ? 'warning' : 'success'} text={dirty ? '有未保存草稿' : '所有更改已保存'} />
    </div>
    <FormField label="每页条数">
      <InputNumber
        value={draft.pageSize}
        min={5}
        max={50}
        step={5}
        onValueChange={next => setDraft(cur => ({ ...cur, pageSize: next ?? 20 }))}
      />
    </FormField>
    <FormField label="本地完成提示">
      <Switch
        checked={draft.notifications}
        aria-label="本地完成提示"
        onCheckedChange={notifications => setDraft(cur => ({ ...cur, notifications }))}
      />
    </FormField>
    <div className="doc-example-row">
      <Popconfirm
        title="恢复默认草稿？"
        description="将用默认值覆盖当前草稿，点击保存后才会生效。"
        confirmLabel="确认恢复"
        cancelLabel="取消"
        tone="warning"
        onConfirm={() => setDraft({ ...defaults })}
        trigger={<Button variant="secondary" size="sm">恢复默认</Button>}
      />
      <Button size="sm" disabled={!dirty} onClick={() => setSaved({ ...draft })}>保存更改</Button>
    </div>
  </div>;
}

interface BatchRow { id: string; name: string; updatedAt: string; status: 'ready' | 'draft' | 'readonly' }

const initialBatchRows: readonly BatchRow[] = [
  { id: 'b-1', name: '控件状态检查表', updatedAt: '2026-11-04', status: 'draft' },
  { id: 'b-2', name: 'Spacing scale', updatedAt: '2026-11-03', status: 'draft' },
  { id: 'b-3', name: 'Button 使用规范', updatedAt: '2026-11-02', status: 'ready' },
  { id: 'b-4', name: '只读资源说明', updatedAt: '2026-10-28', status: 'readonly' },
];

function BatchTableActionsExample() {
  const [rows, setRows] = useState<BatchRow[]>([...initialBatchRows]);
  const [range, setRange] = useState<DateRange | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<string[]>(['b-1']);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [notice, setNotice] = useState('勾选非只读行后出现批量操作栏。');

  const visible = rows.filter(row => !range || (row.updatedAt >= range[0] && row.updatedAt <= range[1]));
  const columns: readonly DataTableColumn<BatchRow>[] = [
    { key: 'name', title: '资源名称', dataIndex: 'name', hideable: false, sortable: true },
    {
      key: 'status',
      title: '状态',
      dataIndex: 'status',
      render: val => <Badge tone={val === 'ready' ? 'success' : val === 'draft' ? 'warning' : 'neutral'} text={val === 'ready' ? '已就绪' : val === 'draft' ? '草稿' : '只读'} />,
    },
    { key: 'updatedAt', title: '更新日期', dataIndex: 'updatedAt', sortable: true },
  ];

  const markReady = () => {
    const set = new Set(selectedKeys);
    setRows(cur => cur.map(row => set.has(row.id) && row.status !== 'readonly' ? { ...row, status: 'ready' } : row));
    setNotice(`已将 ${selectedKeys.length} 项标记为已就绪。`);
    setSelectedKeys([]);
  };

  const deleteSelected = () => {
    const set = new Set(selectedKeys);
    setRows(cur => cur.filter(row => !set.has(row.id)));
    setNotice(`已删除 ${selectedKeys.length} 项。`);
    setSelectedKeys([]);
    setConfirmOpen(false);
  };

  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <div style={{ width: 'min(100%, 240px)' }}>
        <DateRangePicker
          label="更新日期区间"
          value={range}
          onValueChange={setRange}
          presets={[
            { label: '11 月初', value: ['2026-11-01', '2026-11-05'] },
            { label: '全部记录', value: ['2026-10-28', '2026-11-05'] },
          ]}
        />
      </div>
      {rows.length < initialBatchRows.length && (
        <Button size="sm" variant="secondary" onClick={() => { setRows([...initialBatchRows]); setSelectedKeys([]); setNotice('已恢复演示条目。'); }}>恢复演示条目</Button>
      )}
    </div>
    <DataTable
      label="批量操作示例表"
      rowKey="id"
      data={visible}
      columns={columns}
      columnVisibility
      rowSelection={{
        selectedRowKeys: selectedKeys,
        onChange: keys => setSelectedKeys(keys),
        getCheckboxDisabled: row => row.status === 'readonly',
      }}
      toolbar={selectedKeys.length > 0 ? (
        <div className="doc-example-row">
          <Badge tone="accent" count={selectedKeys.length} />
          <Button size="sm" variant="secondary" onClick={markReady}>标记已就绪</Button>
          <Button size="sm" variant="danger-soft" onClick={() => setConfirmOpen(true)}>批量删除</Button>
          <Button size="sm" variant="ghost" onClick={() => setSelectedKeys([])}>取消选择</Button>
        </div>
      ) : undefined}
    />
    <ConfirmDialog
      open={confirmOpen}
      onOpenChange={setConfirmOpen}
      title={`删除选中的 ${selectedKeys.length} 项资源？`}
      description="删除后无法撤销，只读条目不会被包含。"
      confirmLabel="确认批量删除"
      cancelLabel="取消"
      tone="danger"
      onConfirm={deleteSelected}
    />
    <p className="doc-example-note">{notice}</p>
  </div>;
}

function MultiStepWizardExample() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [kind, setKind] = useState('document');
  const [tags, setTags] = useState<string[]>(['发布']);
  const [tagDraft, setTagDraft] = useState('');
  const [ready, setReady] = useState(true);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  const next = () => {
    if (step === 0) {
      if (!name.trim()) { setError('请输入资源名称。'); nameRef.current?.focus(); return; }
      setError(''); setStep(1); return;
    }
    if (step === 1) setStep(2);
  };

  const finish = () => {
    setDone(`已创建「${name.trim()}」（${ready ? '已就绪' : '草稿'}）`);
    setStep(0); setName(''); setError('');
  };

  return <div className="doc-example-stack">
    <Steps
      label="新建向导步骤"
      current={step}
      status={step === 0 && error ? 'error' : 'process'}
      items={[{ title: '基本信息' }, { title: '标签与状态' }, { title: '核对创建' }]}
      onStepClick={idx => { if (idx < step) setStep(idx); }}
    />
    {step === 0 && <>
      <FormField id="pat-wiz-name" label="资源名称" required error={error}>
        <Input ref={nameRef} value={name} placeholder="例如：版本发布清单" onChange={e => { setName(e.target.value); setError(''); }} />
      </FormField>
      <FormField label="资源类型">
        <Select value={kind} onValueChange={setKind} options={[{ value: 'document', label: '文档' }, { value: 'checklist', label: '清单' }]} />
      </FormField>
    </>}
    {step === 1 && <>
      <FormField label="标签">
        <TagInput value={tags} onValueChange={setTags} draft={tagDraft} onDraftChange={setTagDraft}
          onAdd={() => { if (tagDraft.trim()) { setTags(c => [...c, tagDraft.trim()]); setTagDraft(''); } }}
          addLabel="添加" removeLabel={tag => `移除 ${tag}`} />
      </FormField>
      <Checkbox checked={ready} onChange={e => setReady(e.target.checked)}>创建后标记为已就绪</Checkbox>
    </>}
    {step === 2 && <DescriptionList items={[
      { label: '名称', value: name.trim() },
      { label: '类型', value: kind === 'document' ? '文档' : '清单' },
      { label: '状态', value: ready ? '已就绪' : '草稿' },
      { label: '标签', value: tags.join('、') || '无' },
    ]} />}
    <div className="doc-example-row">
      {step > 0 && <Button size="sm" variant="secondary" onClick={() => setStep(c => c - 1)}>上一步</Button>}
      {step < 2 ? <Button size="sm" onClick={next}>下一步</Button> : <Button size="sm" onClick={finish}>确认创建</Button>}
    </div>
    {done && <InlineAlert tone="success">{done}</InlineAlert>}
  </div>;
}

export const patternExamples: Record<PatternId, readonly PatternExample[]> = {
  'resource-browser': [
    {
      id: 'browse',
      title: '筛选、列表与详情',
      titleEn: 'Filters, list, and details',
      description: '关键词与状态筛选共用同一份数据；无结果时保留筛选并给出清除动作，详情在抽屉中打开。',
      descriptionEn: 'Keyword and status filters share one data source; no matches keep the filters and offer a clear action, while details open in a drawer.',
      code: `import { useState } from 'react';
import { Button, DescriptionList, Drawer, Empty, Input, Select, StatusBadge, Table, Tag } from '@radishintelligence/radish-ui-react';
import { Search } from 'lucide-react';

const rows = [
  { name: '发布检查清单', kind: '清单', status: 'ready', statusLabel: '已发布', tone: 'success', summary: '发布前的检查项与负责人。' },
  { name: '接口规范', kind: '文档', status: 'draft', statusLabel: '草稿', tone: 'neutral', summary: '组件 API 与事件约定。' },
] as const;

export function ResourceBrowser() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<(typeof rows)[number] | null>(null);
  const visible = rows.filter(row => (status === 'all' || row.status === status)
    && row.name.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Input aria-label="搜索资源" placeholder="搜索资源" value={query} onChange={event => setQuery(event.target.value)} />
      <Select label="状态筛选" size="sm" value={status} onValueChange={setStatus} options={[
        { value: 'all', label: '全部状态' },
        { value: 'ready', label: '已发布' },
        { value: 'draft', label: '草稿' },
      ]} />
    </div>
    {visible.length === 0 ? <Empty icon={<Search aria-hidden="true" />} title="没有匹配的资源" description="调整筛选条件后重试。"
      action={<Button variant="secondary" onClick={() => { setQuery(''); setStatus('all'); }}>清除筛选</Button>} /> : <Table label="资源列表">
      <thead><tr><th scope="col">资源</th><th scope="col">类型</th><th scope="col">状态</th><th scope="col">操作</th></tr></thead>
      <tbody>{visible.map(row => <tr key={row.name}>
        <td>{row.name}</td><td>{row.kind}</td>
        <td><StatusBadge tone={row.tone}>{row.statusLabel}</StatusBadge></td>
        <td><Button size="sm" variant="secondary" onClick={() => setSelected(row)}>查看</Button></td>
      </tr>)}</tbody>
    </Table>}
    <Drawer open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}
      title={selected?.name ?? '资源详情'} footer={<Button onClick={() => setSelected(null)}>关闭</Button>}>
      {selected && <DescriptionList items={[
        { label: '类型', value: selected.kind },
        { label: '状态', value: <StatusBadge tone={selected.tone}>{selected.statusLabel}</StatusBadge> },
        { label: '说明', value: selected.summary },
        { label: '标签', value: <div className="doc-example-row">{selected.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}</div> },
      ]} />}
    </Drawer>
  </div>;
}`,
      preview: <ResourceBrowserExample />,
    },
  ],
  'settings-form': [
    {
      id: 'dirty-save',
      title: '未保存状态与保存',
      titleEn: 'Dirty state and save',
      description: '保存按钮跟随草稿变化；状态文本用 aria-live 播报，保存后焦点留在反馈附近。',
      descriptionEn: 'The save button follows the draft; the status uses aria-live, and focus stays near the feedback after saving.',
      code: `import { useState, type FormEvent } from 'react';
import { Button, FormField, InlineAlert, InputNumber, RadioGroup, Switch, Tabs, TabsContent, TabsList } from '@radishintelligence/radish-ui-react';

interface Draft { density: string; notifications: boolean; pageSize: number }

export function SettingsForm() {
  const [draft, setDraft] = useState<Draft>({ density: 'standard', notifications: true, pageSize: 20 });
  const [saved, setSaved] = useState<Draft>(draft);
  const [error, setError] = useState('');
  const dirty = draft.density !== saved.density || draft.notifications !== saved.notifications || draft.pageSize !== saved.pageSize;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.pageSize < 5 || draft.pageSize > 50) { setError('每页条数需在 5–50 之间。'); return; }
    setError(''); setSaved({ ...draft });
  }
  return <form className="doc-example-stack" onSubmit={submit} noValidate>
    <Tabs defaultValue="appearance">
      <TabsList label="设置分区" items={[{ value: 'appearance', label: '外观' }, { value: 'reading', label: '阅读' }]} />
      <TabsContent value="appearance"><div className="doc-example-stack">
        <FormField label="界面密度">
          <RadioGroup value={draft.density} onValueChange={density => setDraft({ ...draft, density })} options={[
            { value: 'compact', label: '紧凑' },
            { value: 'standard', label: '标准' },
            { value: 'spacious', label: '宽松' },
          ]} />
        </FormField>
        <FormField label="通知">
          <Switch id="pattern-settings-notifications" checked={draft.notifications}
            onCheckedChange={notifications => setDraft({ ...draft, notifications })} />
        </FormField>
      </div></TabsContent>
      <TabsContent value="reading">
        <FormField label="资源库每页条数">
          <InputNumber value={draft.pageSize} min={5} max={50} step={5}
            onValueChange={pageSize => setDraft({ ...draft, pageSize: pageSize ?? 20 })} />
        </FormField>
      </TabsContent>
    </Tabs>
    {error && <InlineAlert tone="danger" title="无法保存">{error}</InlineAlert>}
    <div className="doc-example-row">
      <span role="status" aria-live="polite">{dirty ? '有未保存的更改' : '所有更改已保存'}</span>
      <Button type="submit" disabled={!dirty}>保存</Button>
    </div>
  </form>;
}`,
      preview: <SettingsFormExample />,
    },
  ],
  'create-resource-dialog': [
    {
      id: 'create',
      title: '新建资源对话框',
      titleEn: 'Create-resource dialog',
      description: '名称、标签与附件在同一个表单内校验；初始焦点和关闭后的回焦由 Dialog 承担，上传只保留本地元数据。',
      descriptionEn: 'Name, tags, and attachments validate in one form; the dialog owns initial focus and focus return, and upload keeps local metadata only.',
      code: `import { useRef, useState } from 'react';
import { Button, Checkbox, Dialog, Form, FormField, Input, Select, TagInput, Textarea, Upload, type UploadFile } from '@radishintelligence/radish-ui-react';

export function CreateResourceDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [draftTag, setDraftTag] = useState('');
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [errors, setErrors] = useState({ name: '', tags: '', files: '' });
  const nameRef = useRef<HTMLInputElement>(null);
  function addTag() {
    const tag = draftTag.trim();
    if (!tag || tags.includes(tag)) return;
    if (tags.length >= 3) { setErrors(current => ({ ...current, tags: '最多 3 个标签。' })); return; }
    setTags(current => [...current, tag]); setDraftTag('');
  }
  function addFiles(selected: readonly File[]) {
    if (files.length + selected.length > 2) { setErrors(current => ({ ...current, files: '最多 2 个附件。' })); return; }
    setFiles(current => [...current, ...selected.map(file => ({ id: crypto.randomUUID(), name: file.name, size: file.size, type: file.type }))]);
  }
  function validate() {
    const next = {
      name: name.trim() ? '' : '请输入资源名称。',
      tags: tags.length > 3 ? '最多 3 个标签。' : '',
      files: files.length > 2 ? '最多 2 个附件。' : '',
    };
    setErrors(next);
    return { 'pattern-create-name': next.name, 'pattern-create-tags': next.tags, 'pattern-create-files': next.files };
  }
  return <>
    <Button onClick={() => setOpen(true)}>新建资源</Button>
    <Dialog open={open} onOpenChange={setOpen} title="新建资源" initialFocusRef={nameRef}
      footer={<>
        <Button variant="secondary" onClick={() => setOpen(false)}>取消</Button>
        <Button type="submit" form="pattern-create-form">创建</Button>
      </>}>
      <Form id="pattern-create-form" validate={validate} onValidSubmit={() => setOpen(false)}>
        <FormField id="pattern-create-name" label="资源名称" required error={errors.name}>
          <Input ref={nameRef} value={name} onChange={event => setName(event.target.value)} />
        </FormField>
        <FormField label="资源类型">
          <Select value="document" onValueChange={() => {}} options={[{ value: 'document', label: '文档' }, { value: 'checklist', label: '清单' }]} />
        </FormField>
        <FormField label="资源说明"><Textarea rows={3} /></FormField>
        <FormField id="pattern-create-tags" label="标签" hint="最多 3 个；Enter 添加。" error={errors.tags}>
          <TagInput value={tags} onValueChange={setTags} draft={draftTag} onDraftChange={setDraftTag}
            onAdd={addTag} addLabel="添加" removeLabel={tag => '移除标签 ' + tag} />
        </FormField>
        <FormField id="pattern-create-files" label="附件" hint="最多 2 个 .md / .txt / .pdf 文件。" error={errors.files}>
          <Upload files={files} onFilesSelected={addFiles}
            onRemove={file => setFiles(current => current.filter(item => item.id !== file.id))}
            removeLabel={file => '移除附件 ' + file.name} prompt="拖入文件，或点击选择" accept=".md,.txt,.pdf" />
        </FormField>
        <Checkbox checked={false} onChange={() => {}}>创建后继续新建</Checkbox>
      </Form>
    </Dialog>
  </>;
}`,
      preview: <CreateResourceDialogExample />,
    },
  ],
  'destructive-confirmation': [
    {
      id: 'confirm-delete',
      title: '删除确认',
      titleEn: 'Delete confirmation',
      description: '危险操作使用明确的动词和后果说明；取消回到触发按钮，确认后只播报结果。',
      descriptionEn: 'A destructive action uses a specific verb and explains the consequence; cancel returns to the trigger, while confirmation only announces the result.',
      code: `import { useState } from 'react';
import { Button, ConfirmDialog, InlineAlert } from '@radishintelligence/radish-ui-react';

export function DestructiveConfirmation() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('');
  return <div className="doc-example-stack">
    <div className="doc-example-row">
      <Button variant="danger" onClick={() => { setResult(''); setOpen(true); }}>删除资源</Button>
    </div>
    {result && <InlineAlert tone="success" title="操作已完成">{result}</InlineAlert>}
    <ConfirmDialog open={open} onOpenChange={setOpen} title="删除资源" description="删除后不可恢复。"
      confirmLabel="删除" cancelLabel="取消" tone="danger"
      onConfirm={() => { setOpen(false); setResult('发布检查清单已删除。'); }}>
      <p>“发布检查清单”将被永久删除。</p>
    </ConfirmDialog>
  </div>;
}`,
      preview: <DestructiveConfirmationExample />,
    },
  ],
  'async-state-recovery': [
    {
      id: 'state-matrix',
      title: '加载、空态与失败恢复',
      titleEn: 'Loading, empty, and error recovery',
      description: '用 Spin、Empty 与 Result 明确隔离四种数据状态，出错时提供就地重试与恢复操作。',
      descriptionEn: 'Isolate loading, empty, error, and 404 states with Spin, Empty, and Result while offering in-place retry and recovery.',
      code: `import { useState } from 'react';
import { Button, Card, Empty, Result, Spin, ToggleGroup } from '@radishintelligence/radish-ui-react';

export function AsyncStateRecovery() {
  const [view, setView] = useState<'loading' | 'empty' | 'error' | 'not-found'>('loading');
  return <div className="doc-example-stack">
    <ToggleGroup label="状态" size="sm" value={view} onValueChange={next => next && setView(next as typeof view)} items={[
      { value: 'loading', label: '加载中' },
      { value: 'empty', label: '空数据' },
      { value: 'error', label: '读取失败' },
      { value: 'not-found', label: '404 缺失' },
    ]} />
    <Card tone="muted" padding="md">
      {view === 'loading' && <div className="doc-example-stack" role="status" aria-busy="true">
        <Spin tip="正在读取本地资源…" />
        <Skeleton width="72%" height={14} />
        <Skeleton width="100%" height={14} />
      </div>}
      {view === 'empty' && <Empty title="还没有资源" action={<Button size="sm" variant="secondary">新建资源</Button>} />}
      {view === 'error' && <Result status="error" title="资源未能载入" subTitle="请重试或恢复默认数据。"
        extra={<Button size="sm" onClick={() => setView('loading')}>重试</Button>} />}
      {view === 'not-found' && <Result status="404" title="资源不存在或未能读取" />}
    </Card>
  </div>;
}`,
      preview: <AsyncStateRecoveryExample />,
    },
  ],
  'inline-draft-safeguard': [
    {
      id: 'popconfirm-reset',
      title: '原地确认恢复草稿',
      titleEn: 'Inline Popconfirm draft reset',
      description: '使用 Badge 标记草稿变更，通过 Popconfirm 原地确认恢复默认值，不打断当前表单焦点上下文。',
      descriptionEn: 'Use Badge for dirty draft status and Popconfirm to confirm resetting defaults inline without leaving the form.',
      code: `import { useState } from 'react';
import { Badge, Button, FormField, InputNumber, Popconfirm, Switch } from '@radishintelligence/radish-ui-react';

export function InlineDraftSafeguard() {
  const defaults = { pageSize: 20, notifications: true };
  const [draft, setDraft] = useState(defaults);
  const [saved, setSaved] = useState(defaults);
  const dirty = draft.pageSize !== saved.pageSize || draft.notifications !== saved.notifications;
  return <div className="doc-example-stack">
    <Badge tone={dirty ? 'warning' : 'success'} text={dirty ? '有未保存草稿' : '所有更改已保存'} />
    <FormField label="每页条数">
      <InputNumber value={draft.pageSize} min={5} max={50} step={5} onValueChange={v => setDraft(c => ({ ...c, pageSize: v ?? 20 }))} />
    </FormField>
    <FormField label="本地完成提示">
      <Switch checked={draft.notifications} aria-label="本地完成提示" onCheckedChange={v => setDraft(c => ({ ...c, notifications: v }))} />
    </FormField>
    <div className="doc-example-row">
      <Popconfirm title="恢复默认草稿？" description="将用默认值覆盖当前草稿，保存后生效。"
        confirmLabel="确认恢复" cancelLabel="取消" tone="warning"
        onConfirm={() => setDraft({ ...defaults })}
        trigger={<Button variant="secondary" size="sm">恢复默认</Button>} />
      <Button size="sm" disabled={!dirty} onClick={() => setSaved({ ...draft })}>保存更改</Button>
    </div>
  </div>;
}`,
      preview: <InlineDraftSafeguardExample />,
    },
  ],
  'batch-table-actions': [
    {
      id: 'batch-toolbar',
      title: '日期筛选、列显隐与批量勾选操作栏',
      titleEn: 'Date filtering, column visibility, and batch action bar',
      description: '组合 DateRangePicker 与 DataTable 行多选、列显隐和顶部批量操作栏，屏蔽只读行并以 ConfirmDialog 保护批量删除。',
      descriptionEn: 'Compose DateRangePicker and DataTable row selection, column visibility, and a contextual batch bar while locking read-only rows and confirming bulk deletes.',
      code: `import { useState } from 'react';
import { Badge, Button, ConfirmDialog, DataTable, DateRangePicker } from '@radishintelligence/radish-ui-react';

export function BatchTableActions() {
  const [range, setRange] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState(['b-1']);
  return <>
    <DateRangePicker label="更新日期区间" value={range} onValueChange={setRange} />
    <DataTable
      label="批量操作示例表"
      rowKey="id"
      data={rows}
      columns={columns}
      columnVisibility
      rowSelection={{
        selectedRowKeys: selectedKeys,
        onChange: keys => setSelectedKeys(keys),
        getCheckboxDisabled: row => row.status === 'readonly',
      }}
      toolbar={selectedKeys.length > 0 && <>
        <Badge tone="accent" count={selectedKeys.length} />
        <Button size="sm" variant="secondary" onClick={markReady}>标记已就绪</Button>
        <Button size="sm" variant="danger-soft" onClick={openConfirm}>批量删除</Button>
      </>}
    />
  </>;
}`,
      preview: <BatchTableActionsExample />,
    },
  ],
  'multi-step-wizard': [
    {
      id: 'guided-wizard',
      title: '三步校验向导与汇总确认',
      titleEn: 'Three-step validated wizard with review',
      description: '用 Steps 串联基本信息、标签状态与核对确认三步，出错拦截停留当前步，已完成步骤支持点击回退并保留草稿。',
      descriptionEn: 'Drive basics, tags/status, and final review with Steps: validation halts on the current step, and completed steps allow back-navigation with draft preservation.',
      code: `import { useState } from 'react';
import { Button, Checkbox, DescriptionList, FormField, Input, Select, Steps, TagInput } from '@radishintelligence/radish-ui-react';

export function MultiStepWizard() {
  const [step, setStep] = useState(0);
  return <>
    <Steps
      label="新建向导步骤"
      current={step}
      status={step === 0 && error ? 'error' : 'process'}
      items={[{ title: '基本信息' }, { title: '标签与状态' }, { title: '核对创建' }]}
      onStepClick={idx => { if (idx < step) setStep(idx); }}
    />
    {/* 按当前 step 渲染字段或 DescriptionList 汇总，底部提供上一步 / 下一步 / 确认创建 */}
  </>;
}`,
      preview: <MultiStepWizardExample />,
    },
  ],
  'ai-agent-workspace': [
    {
      id: 'split-approval-workspace',
      title: '双栏对话、思考折叠与计划审批',
      titleEn: 'Split conversation, reasoning trace, and plan approval',
      description: '左侧组合 Conversation、ReasoningSteps、PlanCard 与 PromptInput，右侧以 Resizable 并置 CodeBlock Diff 画布，窄容器自动纵向折叠。',
      descriptionEn: 'Combines Conversation, ReasoningSteps, PlanCard, and PromptInput on the left with a Resizable CodeBlock diff canvas on the right.',
      code: `import { Conversation, Message, PlanCard, PromptInput, ReasoningSteps, Resizable, CodeBlock } from '@radishintelligence/radish-ui-react';

export function AiAgentWorkspace() {
  return (
    <Resizable
      defaultSize={58}
      primary={<Conversation>
        <Message role="assistant" author="Radish 助手">
          <ReasoningSteps status="done" duration="0.6s" steps={steps} />
          <PlanCard title="应用按压阻尼微调" status={status} tasks={tasks} onApprove={approve} />
        </Message>
      </Conversation>}
      secondary={<CodeBlock title="src/Button.tsx" language="diff" diff code={patch} />}
    />
  );
}`,
      preview: <AiAgentWorkspacePreview />,
    },
  ],
};
