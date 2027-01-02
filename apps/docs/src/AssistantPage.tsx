import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Avatar, Button, Card, CodeBlock, Conversation, Message, MessageActions, PlanCard, PromptInput,
  ReasoningSteps, Resizable, ScrollArea, StatusBadge, Tag, ToolCall, toast,
} from '@radishintelligence/radish-ui-react';
import { ArrowUpRight, RotateCcw, Sparkles } from 'lucide-react';
import { buildPromptCommands, buildQuickPrompts, resolveAssistantTurn, type AssistantTurn } from './assistant-engine';
import { groupLabel, type ComponentEntry } from './component-catalog';
import { copyText } from './CopyButton';
import type { Locale, Translate } from './model';
import type { AccentPreset } from './ThemeStudio';
import './assistant-page.css';

export interface AssistantPageProps {
  t: Translate;
  locale: Locale;
  initialPrompt?: string;
  onInitialPromptConsumed?: () => void;
  onApplyAppearance: (theme: 'light' | 'dark', accent: AccentPreset) => void;
}

export function AssistantPage({
  t,
  locale,
  initialPrompt,
  onInitialPromptConsumed,
  onApplyAppearance,
}: AssistantPageProps) {
  const turnSeq = useRef(1);
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<AssistantTurn[]>(() => [
    resolveAssistantTurn(locale === 'en' ? '/plan approval workflow' : '/plan 搭建审批流', locale, 'turn-0'),
  ]);
  const [activeTurnId, setActiveTurnId] = useState('turn-0');
  const [splitSize, setSplitSize] = useState(56);

  const commands = useMemo(() => buildPromptCommands(locale), [locale]);
  const quickPrompts = useMemo(() => buildQuickPrompts(locale), [locale]);

  const submitPrompt = useCallback((raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const id = `turn-${turnSeq.current++}`;
    const nextTurn = resolveAssistantTurn(text, locale, id);
    setTurns(prev => [...prev, nextTurn]);
    setActiveTurnId(id);
    setDraft('');
  }, [locale]);

  useEffect(() => {
    if (!initialPrompt) return;
    submitPrompt(initialPrompt);
    onInitialPromptConsumed?.();
  }, [initialPrompt, onInitialPromptConsumed, submitPrompt]);

  const activeTurn = turns.find(item => item.id === activeTurnId) ?? turns[turns.length - 1];

  const handleApprovePlan = (turn: AssistantTurn) => {
    const action = turn.plan?.action;
    setTurns(prev => prev.map(item => item.id !== turn.id || !item.plan ? item : {
      ...item,
      plan: {
        ...item.plan,
        status: 'done',
        tasks: item.plan.tasks.map(task => ({ ...task, status: 'done' })),
      },
    }));
    if (action?.type === 'theme' && action.theme && action.accent) {
      onApplyAppearance(action.theme, action.accent);
      toast.success(t(
        `已应用 ${action.theme === 'dark' ? '暗色' : '浅色'} · ${action.accent} 主题`,
        `Applied ${action.theme} · ${action.accent} theme`,
      ));
    } else if (action?.type === 'navigate' && action.href) {
      window.location.hash = action.href;
    } else {
      void copyText(turn.code).catch(() => {});
      toast.success(t('已批准计划并复制推荐代码', 'Plan approved and snippet copied'));
    }
  };

  const handleRejectPlan = (turnId: string) => {
    setTurns(prev => prev.map(item => item.id !== turnId || !item.plan ? item : {
      ...item,
      plan: { ...item.plan, status: 'rejected' },
    }));
    toast.info(t('已取消本次计划', 'Plan dismissed'));
  };

  const handleReset = () => {
    const fresh = resolveAssistantTurn(locale === 'en' ? '/find table filter' : '/find 表格与筛选', locale, `turn-${turnSeq.current++}`);
    setTurns([fresh]);
    setActiveTurnId(fresh.id);
    setDraft('');
  };

  const chatPane = <div className="assistant-chat">
    <Conversation
      className="assistant-conversation"
      label={t('组件助手对话流', 'Component assistant conversation')}
      scrollToBottomLabel={t('回到底部', 'Back to latest')}>
      {turns.map(turn => <div key={turn.id} className="assistant-turn">
        <Message role="user" timestamp={turn.timestamp}>
          <p>{turn.prompt}</p>
        </Message>
        <Message
          role="assistant"
          author={t('Radish 组件助手', 'Radish Assistant')}
          avatar={<Avatar size="sm" name="R" />}
          timestamp={turn.timestamp}
          actions={<MessageActions
            copyText={turn.reply}
            onFeedback={(val, reason) => {
              if (!val) return;
              toast.info(val === 'up'
                ? t('已记录正向反馈', 'Positive feedback recorded')
                : reason
                  ? t(`已记录反馈：${reason}`, `Feedback recorded: ${reason}`)
                  : t('已记录改进反馈', 'Feedback recorded'));
            }}
            feedbackReasons={locale === 'en'
              ? ['Needs more detail', 'Wrong component']
              : ['希望更详细', '组件匹配偏差']}
            extra={<Button size="sm" variant="ghost" onClick={() => setActiveTurnId(turn.id)}>
              {activeTurn?.id === turn.id ? t('画布已同步', 'Shown on canvas') : t('在右侧画布查看', 'Show on canvas')}
            </Button>}
          />}>
          <ReasoningSteps
            steps={turn.reasoning}
            status="done"
            summary={t('已检索本地目录', 'Searched local catalog')}
            duration={turn.duration}
          />
          <ToolCall
            name={turn.toolCall.name}
            summary={turn.toolCall.summary}
            status="success"
            duration={turn.toolCall.duration}
            args={turn.toolCall.args}
            result={turn.toolCall.result}
          />
          <p>{turn.reply}</p>
          {turn.plan && <PlanCard
            title={turn.plan.title}
            summary={turn.plan.summary}
            status={turn.plan.status}
            tasks={turn.plan.tasks}
            details={turn.plan.details}
            approveLabel={t('批准执行', 'Approve')}
            rejectLabel={t('取消', 'Dismiss')}
            onApprove={() => handleApprovePlan(turn)}
            onReject={() => handleRejectPlan(turn.id)}
          />}
        </Message>
      </div>)}
    </Conversation>
    <div className="assistant-composer">
      <div className="assistant-presets" role="group" aria-label={t('快捷指令示例', 'Quick command presets')}>
        {quickPrompts.map(item => <button
          key={item}
          type="button"
          className="assistant-preset-chip"
          onClick={() => submitPrompt(item)}>
          {item}
        </button>)}
      </div>
      <PromptInput
        variant="pill"
        value={draft}
        onValueChange={setDraft}
        onSubmit={submitPrompt}
        commands={commands}
        badge={<><Sparkles size={13} aria-hidden="true" /><span>{t('组件助手', 'Assistant')}</span></>}
        label={t('向组件助手发送指令', 'Send a command to the component assistant')}
        placeholder={t('搜索组件或输入 / 命令（如 /theme dark cobalt）…', 'Search components or type / for commands…')}
        submitLabel={t('发送指令', 'Send command')}
      />
    </div>
  </div>;

  const canvasPane = <ScrollArea className="assistant-canvas-scroll" orientation="vertical" type="hover" fade>
    <div className="assistant-canvas">
      <div className="assistant-canvas__head">
        <h2>{t('关联组件与组合代码', 'Matched components & recipe')}</h2>
        {activeTurn && <StatusBadge tone="accent">{activeTurn.matched.length} {t('项匹配', 'matches')}</StatusBadge>}
      </div>
      {activeTurn && <>
        <div className="assistant-matches">
          {activeTurn.matched.map((item: ComponentEntry) => <Card key={item.id} asChild padding="sm" interactive>
            <a className="assistant-match-card" href={`#/components/${item.id}`}>
              <div className="assistant-match-card__top">
                <strong>{item.name}</strong>
                <Tag>{groupLabel(item.group, locale)}</Tag>
              </div>
              <p>{locale === 'en' ? item.summaryEn : item.summary}</p>
              <span className="assistant-match-card__link">
                {t('打开组件文档', 'Open docs')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </span>
            </a>
          </Card>)}
        </div>
        <CodeBlock
          title={activeTurn.codeTitle}
          language={activeTurn.codeLanguage}
          diff={Boolean(activeTurn.isDiff)}
          showLineNumbers
          code={activeTurn.code}
        />
      </>}
    </div>
  </ScrollArea>;

  return <section className="assistant-page" data-assistant-workbench>
    <header className="assistant-header">
      <div className="assistant-header__title">
        <h1>{t('组件助手工作台', 'Component assistant')}</h1>
        <StatusBadge tone="neutral">{t('本地确定性演示 · 无外部模型接入', 'Local deterministic demo · No LLM API')}</StatusBadge>
      </div>
      <div className="assistant-header__actions">
        <Button size="sm" variant="secondary" onClick={handleReset}>
          <RotateCcw size={14} aria-hidden="true" />
          {t('重置会话', 'Reset session')}
        </Button>
      </div>
    </header>
    <Resizable
      className="assistant-split"
      size={splitSize}
      defaultSize={56}
      minSize={34}
      maxSize={72}
      onSizeChange={setSplitSize}
      handleLabel={t('调整对话与画布分栏比例', 'Resize conversation and canvas split')}
      primary={chatPane}
      secondary={canvasPane}
    />
  </section>;
}
