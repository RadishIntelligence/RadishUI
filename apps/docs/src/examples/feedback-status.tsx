import { useState } from 'react';
import { Search } from 'lucide-react';
import {
  Avatar, AvatarGroup, Badge, Button, Card, DescriptionList, Empty, InlineAlert, Kbd, Progress, Result,
  Skeleton, Spin, StatusBadge, Tag, Toast, toast,
} from '@radishintelligence/radish-ui-react';
import type { PilotExample } from '../component-pilot-examples';

const avatarImage = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='",
  "%232B3F55'/%3E%3Ccircle cx='32' cy='23' r='11' fill='%23DCE6F1'/%3E%3Cpath d='M12 62c3-14 11-20 20-20s17 6 20 20' fill='",
  "%23DCE6F1'/%3E%3C/svg%3E",
].join('');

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

function ToastPromiseDemo() {
  const runTask = (shouldFail: boolean) => {
    const task = new Promise<string>((resolve, reject) => {
      window.setTimeout(() => {
        if (shouldFail) reject(new Error('校验超时'));
        else resolve('v26.12.4');
      }, 280);
    });
    toast.promise(task, {
      loading: '正在同步目录契约…',
      success: version => `已同步至 ${version}`,
      error: err => `同步失败：${err instanceof Error ? err.message : '未知错误'}`,
    }).catch(() => {});
  };
  return <div className="doc-example-row">
    <Button onClick={() => runTask(false)}>模拟异步成功</Button>
    <Button variant="danger-soft" onClick={() => runTask(true)}>模拟异步失败</Button>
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
      <Button size="sm" variant="secondary" disabled={loading} onClick={() => setLoading(true)}>
        {loading ? '等待响应中…' : '延迟 400ms 显示'}
      </Button>
    </div>
    <Spin
      spinning={loading}
      delay={400}
      tip="等待响应…"
      action={<Button size="sm" variant="secondary" onClick={() => setLoading(false)}>取消等待</Button>}
    >
      <Card tone="muted" padding="sm"><span className="doc-example-note">短于 400ms 的请求不触发遮罩闪烁；进入等待后可通过取消入口立即停止。</span></Card>
    </Spin>
  </div>;
}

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

function KbdBasic() {
  return <div className="doc-example-row">
    <Kbd>⌘</Kbd>
    <Kbd>K</Kbd>
    <Kbd>Shift</Kbd>
    <Kbd>Enter</Kbd>
    <Kbd>Esc</Kbd>
  </div>;
}

function KbdSizes() {
  return <div className="doc-example-row">
    <Kbd size="sm">⌘K</Kbd>
    <Kbd size="md">⌘K</Kbd>
    <Kbd size="sm">Ctrl</Kbd>
    <Kbd size="md">Ctrl</Kbd>
  </div>;
}

function KbdInline() {
  return <p className="doc-example-note">
    按 <Kbd size="sm">⌘</Kbd> + <Kbd size="sm">K</Kbd> 打开快捷命令面板，按 <Kbd size="sm">Esc</Kbd> 关闭并返回焦点。
  </p>;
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

export const feedbackStatusExamples: Record<string, readonly PilotExample[]> = {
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
      id: 'promise',
      title: '异步流转 toast.promise()',
      titleEn: 'Async flow with toast.promise()',
      description: '自动展示 loading 旋转态并保持不超时，待 Promise 落定后原地切换为 success 或 error。',
      descriptionEn: 'Shows a persistent loading spinner and updates the same toast in place to success or error once the promise settles.',
      code: `<Button onClick={() => toast.promise(syncCatalog(), {
  loading: '正在同步目录契约…',
  success: version => \`已同步至 \${version}\`,
  error: err => \`同步失败：\${err instanceof Error ? err.message : '未知错误'}\`,
})}>
  同步目录
</Button>`,
      preview: <ToastPromiseDemo />,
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
  kbd: [
    {
      id: 'basic',
      title: '常用按键与组合键',
      titleEn: 'Common keys and chords',
      description: '使用原生 <kbd> 呈现单键或组合键帽，自动遵循明暗与高对比语义。',
      descriptionEn: 'Uses native <kbd> to render individual keys or key chords with light, dark, and high-contrast styling.',
      code: `<div>
  <Kbd>⌘</Kbd>
  <Kbd>K</Kbd>
  <Kbd>Shift</Kbd>
  <Kbd>Enter</Kbd>
  <Kbd>Esc</Kbd>
</div>`,
      preview: <KbdBasic />,
    },
    {
      id: 'sizes',
      title: '尺寸档位',
      titleEn: 'Sizes',
      description: 'md 用于常规快捷键说明，sm 适合嵌入菜单项、工具栏与行内文本。',
      descriptionEn: 'Use md for shortcut guides and sm inside menu items, toolbars, and inline text.',
      code: `<div>
  <Kbd size="sm">⌘K</Kbd>
  <Kbd size="md">⌘K</Kbd>
  <Kbd size="sm">Ctrl</Kbd>
  <Kbd size="md">Ctrl</Kbd>
</div>`,
      preview: <KbdSizes />,
    },
    {
      id: 'inline',
      title: '行内快捷键提示',
      titleEn: 'Inline shortcut hints',
      description: '与正文混排时垂直居中，辅助说明键盘操作路径。',
      descriptionEn: 'Aligns cleanly with inline copy to hint at keyboard workflows.',
      code: `<p>按 <Kbd size="sm">⌘</Kbd> + <Kbd size="sm">K</Kbd> 打开快捷命令面板，按 <Kbd size="sm">Esc</Kbd> 关闭。</p>`,
      preview: <KbdInline />,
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
      title: '400ms 防闪烁与取消入口',
      titleEn: '400ms anti-flicker delay & cancel action',
      description: '按家族动效规范设置 delay={400} 避免短请求闪烁，并通过 action 提供遮罩内可聚焦的取消入口。',
      descriptionEn: 'Use delay={400} per family motion rules to avoid flashing on fast responses, and pass action for a focusable cancel button inside the overlay.',
      code: `<Spin
  spinning={loading}
  delay={400}
  tip="等待响应…"
  action={<Button size="sm" variant="secondary" onClick={() => setLoading(false)}>取消等待</Button>}
>
  <Card tone="muted" padding="sm">内容区域</Card>
</Spin>`,
      preview: <SpinDelay />,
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
};
