import { useState } from 'react';
import {
  Avatar, CodeBlock, Conversation, Message, PlanCard, PromptInput, ReasoningSteps, Resizable,
  type PlanCardStatus, type PromptCommand,
} from '@radishintelligence/radish-ui-react';

const patternCommands: readonly PromptCommand[] = [
  { id: '/theme', label: '/theme', description: '生成主题切换计划', insertText: '/theme dark cobalt' },
  { id: '/diff', label: '/diff', description: '查看代码重构 Diff', insertText: '/diff button' },
];

const patchSample = `--- a/src/Button.tsx
+++ b/src/Button.tsx
-.rd-button:active { transform: scale(.975); }
+.rd-button:active { transform: scale(.985); }`;

export function AiAgentWorkspacePreview() {
  const [status, setStatus] = useState<PlanCardStatus>('pending');
  const [draft, setDraft] = useState('');
  const [note, setNote] = useState('点击批准执行或输入 / 体验快捷命令。');

  return <Resizable
    defaultSize={58}
    minSize={38}
    maxSize={72}
    handleLabel="调整协同示例分栏"
    style={{ height: 340 }}
    primary={<div style={{ display: 'grid', gridTemplateRows: 'minmax(0, 1fr) auto', height: '100%', padding: 12, gap: 10 }}>
      <Conversation label="AI 协同示例对话">
        <Message role="user"><p>/diff button</p></Message>
        <Message role="assistant" author="Radish 助手" avatar={<Avatar size="sm" name="R" />}>
          <ReasoningSteps
            status="done"
            summary="已检索目录并生成补丁"
            duration="0.6s"
            steps={[
              { id: '1', title: '定位 Button 样式规则', status: 'done' },
              { id: '2', title: '生成最小增量 Diff', status: 'done' },
            ]}
          />
          <p>{note}</p>
          <PlanCard
            title="应用按压阻尼微调"
            status={status}
            tasks={[
              { id: 't1', label: '核对 +1 / -1 变更行', status: 'done' },
              { id: 't2', label: '确认应用变更', status: status === 'done' ? 'done' : 'todo' },
            ]}
            onApprove={() => { setStatus('done'); setNote('已批准执行，全部检查项已完成。'); }}
            onReject={() => { setStatus('rejected'); setNote('已取消本次变更计划。'); }}
          />
        </Message>
      </Conversation>
      <PromptInput
        variant="pill"
        value={draft}
        onValueChange={setDraft}
        onSubmit={value => { setNote(`已收到本地指令：${value}`); setDraft(''); }}
        commands={patternCommands}
        badge={<span>组件助手</span>}
        placeholder="输入 / 唤出命令…"
      />
    </div>}
    secondary={<div style={{ padding: 12 }}>
      <CodeBlock title="src/Button.tsx" language="diff" diff showLineNumbers code={patchSample} />
    </div>}
  />;
}
