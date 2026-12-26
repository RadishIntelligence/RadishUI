import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  Button, FormField, Input, InputNumber, InputOTP, PasswordInput, TagInput, Textarea, Upload,
  type UploadFile,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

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

export const textInputsExamples: Record<string, readonly PilotExample[]> = {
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
};
