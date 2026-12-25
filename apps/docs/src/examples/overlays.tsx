import { useRef, useState } from 'react';
import { Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Avatar, Button, Card, ConfirmDialog, ContextMenu, Dialog, Drawer, type DrawerSide,
  type DrawerSize, FormField, HoverCard, IconButton, Input, Menu, Popconfirm, Popover, Select,
  StatusBadge, ToggleGroup, Tooltip,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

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

function TooltipBasic() {
  return <div className="doc-example-row"><Tooltip content="保存当前修改"><Button>保存</Button></Tooltip></div>;
}

function TooltipIcon() {
  return <div className="doc-example-row"><Tooltip content="添加资源"><IconButton label="添加资源"><Plus size={16} /></IconButton></Tooltip></div>;
}

function TooltipLink() {
  return <div className="doc-example-row"><Tooltip content="返回组件目录"><a className="text-link" href="#/catalog">组件目录</a></Tooltip></div>;
}

export const overlaysExamples: Record<string, readonly PilotExample[]> = {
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
};
