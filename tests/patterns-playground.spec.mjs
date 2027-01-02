import { test, expect } from './interaction-fixtures.mjs';
import { auditPage } from '../packages/react/skills/radish-ui/scripts/check-radish-ui-geometry.mjs';

test('新增模式：异步加载与异常恢复（Spin / Empty / Result）全状态切换与恢复', async ({ page }) => {
  await page.goto('/#/patterns/async-state-recovery');
  const root = page.locator('[data-pattern="async-state-recovery"]');
  await expect(root).toBeVisible();

  const sample = root.locator('[data-example="state-matrix"]');
  await expect(sample.locator('.rd-spin')).toBeVisible();

  await sample.getByRole('radio', { name: '空数据' }).click();
  await expect(sample.getByRole('heading', { name: '还没有资源' })).toBeVisible();
  await sample.getByRole('button', { name: '载入示例' }).click();
  await expect(sample.getByText('已载入示例资源。')).toBeVisible();
  await expect(sample.getByText('12 项共享资源')).toBeVisible();

  await sample.getByRole('radio', { name: '读取失败' }).click();
  await expect(sample.locator('.rd-result')).toContainText('资源未能载入');
  await sample.getByRole('button', { name: '恢复演示数据' }).click();
  await expect(sample.getByText('已恢复演示数据。')).toBeVisible();

  await sample.getByRole('radio', { name: '404 缺失' }).click();
  await expect(sample.locator('.rd-result__code')).toHaveText('404');
  await sample.getByRole('button', { name: '返回列表' }).click();
  await expect(sample.getByText('12 项共享资源')).toBeVisible();
});

test('新增模式：轻量确认与草稿保护（Badge / Popconfirm 原地确认与重置）', async ({ page }) => {
  await page.goto('/#/patterns/inline-draft-safeguard');
  const root = page.locator('[data-pattern="inline-draft-safeguard"]');
  await expect(root).toBeVisible();

  const sample = root.locator('[data-example="popconfirm-reset"]');
  const statusBadge = sample.locator('.rd-badge-status');
  await expect(statusBadge).toHaveText('所有更改已保存');
  const saveBtn = sample.getByRole('button', { name: '保存更改' });
  await expect(saveBtn).toBeDisabled();

  const pageSize = sample.getByLabel('每页条数');
  await pageSize.fill('10');
  await page.keyboard.press('Tab');
  await expect(statusBadge).toHaveText('有未保存草稿');
  await expect(saveBtn).toBeEnabled();

  const resetBtn = sample.getByRole('button', { name: '恢复默认' });
  await resetBtn.click();
  const pop = page.locator('.rd-popconfirm');
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: '取消' }).click();
  await expect(pop).toBeHidden();
  await expect(pageSize).toHaveValue('10');

  await resetBtn.click();
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: '确认恢复' }).click();
  await expect(pop).toBeHidden();
  await expect(pageSize).toHaveValue('20');
  await expect(statusBadge).toHaveText('所有更改已保存');
});

test('新增模式：批量勾选与筛选操作栏（DataTable / DateRangePicker / ConfirmDialog）与多步表单向导（Steps）', async ({ page }) => {
  await page.goto('/#/patterns/batch-table-actions');
  const batchRoot = page.locator('[data-pattern="batch-table-actions"]');
  await expect(batchRoot).toBeVisible();
  const batchEx = batchRoot.locator('[data-example="batch-toolbar"]');
  await expect(batchEx.getByRole('checkbox', { name: '选择此行 b-4' })).toBeDisabled();
  await batchEx.getByRole('button', { name: '标记已就绪' }).click();
  await expect(batchEx).toContainText('已将 1 项标记为已就绪');

  await page.goto('/#/patterns/multi-step-wizard');
  const wizRoot = page.locator('[data-pattern="multi-step-wizard"]');
  await expect(wizRoot).toBeVisible();
  const wizEx = wizRoot.locator('[data-example="guided-wizard"]');
  await wizEx.getByRole('button', { name: '下一步' }).click();
  await expect(wizEx.getByRole('alert')).toHaveText('请输入资源名称。');
  await wizEx.getByLabel('资源名称').fill('模式向导验证');
  await wizEx.getByRole('button', { name: '下一步' }).click();
  await wizEx.getByRole('button', { name: '下一步' }).click();
  await expect(wizEx.locator('dl.rd-description-list')).toContainText('模式向导验证');
  await wizEx.getByRole('button', { name: '确认创建' }).click();
  await expect(wizEx).toContainText('已创建「模式向导验证」');
});

test('扩展 Props Playground：Popconfirm、Spin、Timeline 与 Drawer 实时属性与重置', async ({ page }) => {
  // Popconfirm playground
  await page.goto('/#/components/popconfirm');
  const popPg = page.locator('[data-playground="popconfirm"]');
  await expect(popPg).toBeVisible();
  await popPg.locator('.doc-playground__stage').getByRole('button', { name: '触发气泡确认' }).click();
  const pop = page.locator('.rd-popconfirm');
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: '确认' }).click();
  await expect(popPg.locator('.doc-playground__stage')).toContainText('已确认 1 次');

  // Spin playground
  await page.goto('/#/components/spin');
  const spinPg = page.locator('[data-playground="spin"]');
  await expect(spinPg).toBeVisible();
  await expect(spinPg.locator('.rd-spin__overlay')).toBeVisible();
  await spinPg.getByRole('switch', { name: '加载中' }).click();
  await expect(spinPg.locator('.rd-spin__overlay')).toBeHidden();
  await expect(spinPg.locator('.doc-playground__code')).toContainText('spinning={false}');
  await spinPg.getByRole('button', { name: '重置参数' }).click();
  await expect(spinPg.locator('.rd-spin__overlay')).toBeVisible();

  // Timeline playground
  await page.goto('/#/components/timeline');
  const tlPg = page.locator('[data-playground="timeline"]');
  await expect(tlPg).toBeVisible();
  await expect(tlPg.locator('.rd-timeline__item--pending')).toBeVisible();
  await tlPg.getByRole('switch', { name: '倒序排列' }).click();
  await expect(tlPg.locator('.doc-playground__code')).toContainText('reverse');
  await tlPg.getByRole('switch', { name: '进行中节点' }).click();
  await expect(tlPg.locator('.rd-timeline__item--pending')).toBeHidden();

  // Drawer playground
  await page.goto('/#/components/drawer');
  const drawerPg = page.locator('[data-playground="drawer"]');
  await expect(drawerPg).toBeVisible();
  await drawerPg.getByRole('button', { name: '打开演练抽屉' }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('节点详情抽屉');
  await drawer.getByRole('button', { name: '完成并关闭' }).click();
  await expect(drawer).toBeHidden();
});

test('扩展 Props Playground：DataTable、DatePicker、Tree 与 Tabs 交互联动', async ({ page }) => {
  // DataTable playground
  await page.goto('/#/components/data-table');
  const tablePg = page.locator('[data-playground="data-table"]');
  await expect(tablePg).toBeVisible();
  await expect(tablePg.locator('.rd-table tbody tr')).toHaveCount(3);
  await tablePg.getByRole('switch', { name: '空数据态' }).click();
  await expect(tablePg.getByText('暂无匹配任务记录')).toBeVisible();
  await expect(tablePg.locator('.doc-playground__code')).toContainText('data={[]}');
  await tablePg.getByRole('button', { name: '重置参数' }).click();
  await expect(tablePg.locator('.rd-table tbody tr')).toHaveCount(3);

  // DatePicker playground
  await page.goto('/#/components/date-picker');
  const datePg = page.locator('[data-playground="date-picker"]');
  await expect(datePg).toBeVisible();
  await expect(datePg.locator('.doc-playground__code')).toContainText('2026-12-25');
  await datePg.getByRole('switch', { name: '禁用' }).click();
  await expect(datePg.locator('.doc-playground__code')).toContainText('disabled');

  // Tree playground
  await page.goto('/#/components/tree');
  const treePg = page.locator('[data-playground="tree"]');
  await expect(treePg).toBeVisible();
  await expect(treePg.locator('.rd-tree__search')).toBeVisible();
  await treePg.getByRole('switch', { name: '内置搜索' }).click();
  await expect(treePg.locator('.rd-tree__search')).toBeHidden();

  // Tabs playground
  await page.goto('/#/components/tabs');
  const tabsPg = page.locator('[data-playground="tabs"]');
  await expect(tabsPg).toBeVisible();
  await tabsPg.getByRole('switch', { name: '可增删标签' }).click();
  await expect(tabsPg.locator('.rd-tab__add')).toBeVisible();
  await tabsPg.locator('.rd-tab__add').click();
  await expect(tabsPg.locator('.doc-playground__stage')).toContainText('当前面板：新视图 1');
});

test('扩展预览组件 Props Playground：MultiSelect、Cascader、ColorPicker、TimePicker 与 Image 失效恢复', async ({ page }) => {
  await page.goto('/#/components/multi-select');
  const msPg = page.locator('[data-playground="multi-select"]');
  await expect(msPg).toBeVisible();
  await expect(msPg.locator('.rd-multiselect__overflow')).toHaveText('+1');
  await msPg.getByRole('switch', { name: '禁用' }).click();
  await expect(msPg.locator('.doc-playground__code')).toContainText('disabled');

  await page.goto('/#/components/cascader');
  const casPg = page.locator('[data-playground="cascader"]');
  await expect(casPg).toBeVisible();
  await casPg.getByRole('switch', { name: '任意级可选' }).click();
  await expect(casPg.locator('.doc-playground__code')).toContainText('changeOnSelect');

  await page.goto('/#/components/color-picker');
  const cpPg = page.locator('[data-playground="color-picker"]');
  await expect(cpPg).toBeVisible();
  await cpPg.getByRole('switch', { name: '显示预设' }).click();
  await expect(cpPg.locator('.doc-playground__code')).toContainText('presets={[]}');

  await page.goto('/#/components/time-picker');
  const tpPg = page.locator('[data-playground="time-picker"]');
  await expect(tpPg).toBeVisible();
  await tpPg.getByRole('switch', { name: '显示秒列' }).click();
  await expect(tpPg.locator('.doc-playground__code')).toContainText('showSeconds');

  // Image playground exercises broken src fallback and clean recovery back to previewable image
  await page.goto('/#/components/image');
  const imgPg = page.locator('[data-playground="image"]');
  await expect(imgPg).toBeVisible();
  await imgPg.getByRole('switch', { name: '模拟失效地址' }).click();
  await expect(imgPg.locator('.rd-image--fallback')).toBeVisible();
  await imgPg.getByRole('switch', { name: '模拟失效地址' }).click();
  await expect(imgPg.locator('.rd-image--previewable')).toBeVisible();
});

test('扩展预览组件 Props Playground：DateRangePicker、TreeSelect、Transfer、NavMenu 与 CheckboxGroup', async ({ page }) => {
  await page.goto('/#/components/date-range-picker');
  const drpPg = page.locator('[data-playground="date-range-picker"]');
  await expect(drpPg).toBeVisible();
  await expect(drpPg.locator('.doc-playground__code')).toContainText('presets={presets}');

  await page.goto('/#/components/tree-select');
  const tsPg = page.locator('[data-playground="tree-select"]');
  await expect(tsPg).toBeVisible();
  await tsPg.getByRole('switch', { name: '多选级联' }).click();
  await expect(tsPg.locator('.doc-playground__code')).not.toContainText('multiple');

  await page.goto('/#/components/transfer');
  const trPg = page.locator('[data-playground="transfer"]');
  await expect(trPg).toBeVisible();
  await trPg.getByRole('switch', { name: '双栏搜索' }).click();
  await expect(trPg.locator('.rd-transfer__search')).toHaveCount(0);

  await page.goto('/#/components/nav-menu');
  const nmPg = page.locator('[data-playground="nav-menu"]');
  await expect(nmPg).toBeVisible();
  await nmPg.getByRole('switch', { name: '收起图标轨' }).click();
  await expect(nmPg.locator('.rd-nav-menu[data-collapsed]')).toBeVisible();

  await page.goto('/#/components/checkbox-group');
  const cgPg = page.locator('[data-playground="checkbox-group"]');
  await expect(cgPg).toBeVisible();
  await expect(cgPg.locator('.rd-checkbox-group--horizontal')).toBeVisible();
});

test('收口全部预览组件 Props Playground（21/21）与组件详情一键复制 AI 上下文', async ({ page }) => {
  await page.addInitScript(() => {
    window.__radishCopied = '';
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: text => {
          window.__radishCopied = String(text);
          return Promise.resolve();
        },
      },
    });
  });

  // 1. Calendar playground + AI context copy button
  await page.goto('/#/components/calendar');
  const calPg = page.locator('[data-playground="calendar"]');
  await expect(calPg).toBeVisible();
  await calPg.getByRole('switch', { name: '限制可选范围' }).click();
  await expect(calPg.locator('.doc-playground__code')).toContainText('minDate="2026-12-05"');

  const copyAiBtn = page.locator('[data-copy-ai-context]');
  await copyAiBtn.click();
  await expect(copyAiBtn).toContainText('已复制 AI 上下文');
  const copiedText = await page.evaluate(() => window.__radishCopied);
  expect(copiedText).toContain('# RadishUI · Calendar (`calendar`)');
  expect(copiedText).toContain('## API 契约');
  expect(copiedText).toContain('## 设计与组合约束');

  // 2. InputOTP playground
  await page.goto('/#/components/input-otp');
  const otpPg = page.locator('[data-playground="input-otp"]');
  await expect(otpPg).toBeVisible();
  await otpPg.getByRole('switch', { name: '校验错误态' }).click();
  await expect(otpPg.locator('.doc-playground__stage')).toContainText('验证码已失效');

  // 3. Accordion playground
  await page.goto('/#/components/accordion');
  const accPg = page.locator('[data-playground="accordion"]');
  await expect(accPg).toBeVisible();
  await accPg.getByRole('combobox', { name: '展开模式' }).click();
  await page.getByRole('option', { name: 'multiple', exact: true }).click();
  await expect(accPg.locator('.doc-playground__code')).toContainText('type="multiple"');

  // 4. ContextMenu, HoverCard & Skeleton playgrounds
  await page.goto('/#/components/context-menu');
  const cmPg = page.locator('[data-playground="context-menu"]');
  await expect(cmPg).toBeVisible();
  await cmPg.getByRole('switch', { name: '禁用菜单' }).click();
  await expect(cmPg.locator('.doc-playground__code')).toContainText('disabled');

  await page.goto('/#/components/hover-card');
  const hcPg = page.locator('[data-playground="hover-card"]');
  await expect(hcPg).toBeVisible();
  await hcPg.getByRole('switch', { name: '显示箭头' }).click();
  await expect(hcPg.locator('.doc-playground__code')).toContainText('arrow={false}');

  await page.goto('/#/components/skeleton');
  const skPg = page.locator('[data-playground="skeleton"]');
  await expect(skPg).toBeVisible();
  await expect(skPg.locator('.doc-playground__canvas .rd-skeleton')).toHaveCount(3);

  // 5. Sparkline playground + Statistic lg/subtle dashboard example
  await page.goto('/#/components/sparkline');
  const spPg = page.locator('[data-playground="sparkline"]');
  await expect(spPg).toBeVisible();
  await expect(spPg.locator('.rd-sparkline--tick svg[role="img"]')).toBeVisible();
  await spPg.getByRole('combobox', { name: '形态' }).click();
  await page.getByRole('option', { name: 'dot', exact: true }).click();
  await expect(spPg.locator('.rd-sparkline--dot svg[role="img"]')).toBeVisible();
  await expect(spPg.locator('.doc-playground__code')).toContainText('variant="dot"');

  await page.goto('/#/components/statistic');
  const statDash = page.locator('[data-example="dashboard"]');
  await expect(statDash.locator('.rd-statistic--lg')).toHaveCount(2);
  await expect(statDash.locator('.rd-statistic__trend--subtle')).toHaveCount(2);
  await expect(statDash.locator('.rd-sparkline')).toHaveCount(2);
});

test('CodeBlock 与 Resizable：Diff、折叠复制、键盘分栏与 Playground', async ({ page }) => {
  // 1. CodeBlock diff, collapsible toggle, copy icon-swap & Playground
  await page.goto('/#/components/code-block');
  const cbPg = page.locator('[data-playground="code-block"]');
  await expect(cbPg).toBeVisible();
  await cbPg.getByRole('switch', { name: 'Diff 模式' }).click();
  await expect(cbPg.locator('.rd-code-block__stat--add')).toContainText('+1');
  await expect(cbPg.locator('.doc-playground__code')).toContainText('diff');
  const cbDiff = page.locator('[data-example="diff"]');
  await expect(cbDiff.locator('.rd-code-block__line[data-diff="add"]')).toHaveCount(2);
  await expect(cbDiff.locator('.rd-code-block__line[data-diff="remove"]')).toHaveCount(1);
  const cbCopy = cbDiff.locator('.rd-code-block__copy');
  await cbCopy.click();
  await expect(cbCopy).toHaveAttribute('data-copied', '');
  await expect(cbCopy.locator('.rd-icon-swap__layer').nth(1)).toHaveAttribute('data-active', 'true');
  const cbCollapse = page.locator('[data-example="collapsible"]');
  await expect(cbCollapse.locator('.rd-code-block__line')).toHaveCount(5);
  await cbCollapse.getByRole('button', { name: /展开其余/ }).click();
  await expect(cbCollapse.locator('.rd-code-block__line')).toHaveCount(13);

  // 2. Resizable keyboard stepping, preset control & Playground
  await page.goto('/#/components/resizable');
  const rsPg = page.locator('[data-playground="resizable"]');
  await expect(rsPg).toBeVisible();
  const rsHoriz = page.locator('[data-example="horizontal"]');
  const handle = rsHoriz.getByRole('separator', { name: '调整对话与预览分栏比例' });
  await expect(handle).toHaveAttribute('aria-valuenow', '42');
  await handle.focus();
  await page.keyboard.press('ArrowRight');
  await expect(handle).toHaveAttribute('aria-valuenow', '47');
  await page.keyboard.press('Shift+ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '46');
  await page.keyboard.press('Enter');
  await expect(handle).toHaveAttribute('aria-valuenow', '42');
  const rsCtrl = page.locator('[data-example="controlled"]');
  await rsCtrl.getByRole('button', { name: '70 / 30' }).click();
  await expect(rsCtrl.getByRole('separator')).toHaveAttribute('aria-valuenow', '70');
});

test('AI Agent 原语与组件助手工作台：首页快捷入口、/ 命令菜单、思考折叠与 PlanCard 实效审批', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/overview');

  // 1. Overview RadishFlow-style assistant dock launches #/assistant with live prompt
  const dock = page.locator('[data-overview-assistant]');
  await expect(dock).toBeVisible();
  const dockInput = dock.getByRole('combobox', { name: '首页组件助手快捷指令输入' });
  const initialHeight = await dockInput.evaluate(el => el.getBoundingClientRect().height);
  await dockInput.fill('第一行\n第二行\n第三行');
  const grownHeight = await dockInput.evaluate(el => el.getBoundingClientRect().height);
  expect(grownHeight).toBeGreaterThan(initialHeight);
  await dockInput.fill('/');
  const cmdMenu = dock.getByRole('listbox', { name: '快捷命令' });
  await expect(cmdMenu).toBeVisible();
  await dockInput.press('End');
  await expect(cmdMenu.getByRole('option').last()).toHaveAttribute('aria-selected', 'true');
  await dockInput.press('Home');
  await expect(cmdMenu.getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
  await page.locator('h1').first().click();
  await expect(cmdMenu).toHaveCount(0);
  await dockInput.fill('/th');
  await expect(dock.getByRole('listbox', { name: '快捷命令' })).toBeVisible();
  await dockInput.press('Enter');
  await expect(dockInput).toHaveValue('/theme dark cobalt');
  await dockInput.press('Enter');

  // 2. Arrives at #/assistant with Resizable split, Conversation, ReasoningSteps, PlanCard, and CodeBlock
  await expect(page.locator('[data-assistant-workbench]')).toBeVisible();
  await expect(page.locator('.assistant-split.rd-resizable')).toBeVisible();
  await expect(page.locator('.assistant-canvas .rd-code-block')).toBeVisible();

  // Expand latest ReasoningSteps and verify inert toggles cleanly
  const lastTurn = page.locator('.assistant-turn').last();
  const lastReasoning = lastTurn.locator('.rd-reasoning__trigger');
  const lastCollapse = lastTurn.locator('.rd-reasoning__collapse');
  await expect(lastReasoning).toHaveAttribute('aria-expanded', 'false');
  await expect(lastCollapse).toHaveAttribute('inert', '');
  await lastReasoning.click();
  await expect(lastReasoning).toHaveAttribute('aria-expanded', 'true');
  await expect(lastCollapse).not.toHaveAttribute('inert', '');

  // Expand latest ToolCall and verify JSON payload + inert toggle
  const lastToolCall = lastTurn.locator('.rd-tool-call');
  await expect(lastToolCall.locator('.rd-tool-call__collapse')).toHaveAttribute('inert', '');
  await lastToolCall.locator('.rd-tool-call__trigger').click();
  await expect(lastToolCall.locator('.rd-tool-call__collapse')).not.toHaveAttribute('inert', '');
  await expect(lastToolCall.locator('.rd-tool-call__pre').first()).toContainText('"theme": "dark"');

  // Verify MessageActions thumbs-down unfolds feedback reasons and Escape restores focus
  const lastMsgActions = lastTurn.locator('.rd-message-actions');
  const thumbsDown = lastMsgActions.getByRole('button', { name: '没有帮助' });
  await thumbsDown.click();
  await expect(thumbsDown).toHaveAttribute('aria-expanded', 'true');
  const firstReason = lastMsgActions.locator('.rd-message-actions__reason').first();
  await firstReason.focus();
  await page.keyboard.press('Escape');
  await expect(thumbsDown).toHaveAttribute('aria-expanded', 'false');
  await expect(thumbsDown).toBeFocused();

  // Approve theme switch PlanCard and verify real theme update + focus recovery onto card
  const latestPlan = lastTurn.locator('.rd-plan-card');
  await latestPlan.getByRole('button', { name: /批准执行/ }).click();
  await expect(latestPlan).toHaveAttribute('data-status', 'done');
  await expect(latestPlan).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-rd-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-rd-accent', 'cobalt');

  // 3. Trigger /diff preset to verify Diff CodeBlock on right canvas
  await page.locator('.assistant-preset-chip', { hasText: '/diff button' }).click();
  await expect(page.locator('.assistant-canvas .rd-code-block__stat--add')).toContainText('+3');

  // 4. Verify all 6 AI component detail pages render cleanly as internal stable with interactive Playgrounds
  for (const id of ['prompt-input', 'conversation', 'reasoning-steps', 'plan-card', 'tool-call', 'message-actions']) {
    await page.goto(`/#/components/${id}`);
    await expect(page.locator(`.component-doc[data-component="${id}"] .component-doc__status`)).toHaveText('内部稳定');
    await expect(page.locator(`[data-playground="${id}"]`)).toBeVisible();
  }
  await page.goto('/#/components/plan-card');
  const planPg = page.locator('[data-playground="plan-card"]');
  await planPg.getByRole('button', { name: '查看详情' }).click();
  await expect(planPg.getByRole('button', { name: '收起详情' })).toHaveAttribute('aria-expanded', 'true');
  await planPg.getByRole('button', { name: /批准执行/ }).click();
  await expect(planPg.locator('.doc-playground__code')).toContainText('status="done"');

  await page.goto('/#/components/prompt-input');
  const promptPg = page.locator('[data-playground="prompt-input"]');
  await promptPg.getByRole('switch', { name: '上下文附件槽' }).click();
  await expect(promptPg.locator('.rd-prompt-input__attachments')).toBeVisible();

  // Verify 3 new canvas workbench preview primitives render with interactive Playgrounds
  for (const id of ['canvas-stage', 'floating-rail', 'floating-panel']) {
    await page.goto(`/#/components/${id}`);
    await expect(page.locator(`.component-doc[data-component="${id}"] .component-doc__status`)).toHaveText('预览');
    await expect(page.locator(`[data-playground="${id}"]`)).toBeVisible();
  }
  await page.goto('/#/components/floating-rail');
  const railPg = page.locator('[data-playground="floating-rail"]');
  await railPg.getByRole('switch', { name: '展开为抽屉' }).click();
  await expect(railPg.locator('.rd-floating-rail[data-expanded]')).toBeVisible();
  await expect(railPg.locator('.rd-floating-rail__pod')).toBeVisible();

  // 5. Verify 9th official pattern ai-agent-workspace & newly added core Playgrounds (scroll-area, toast, select)
  await page.goto('/#/components/scroll-area');
  const saPg = page.locator('[data-playground="scroll-area"]');
  await expect(saPg).toBeVisible();
  await expect(saPg.locator('.doc-playground__code')).toContainText('fade');
  await page.goto('/#/components/toast');
  const toastPg = page.locator('[data-playground="toast"]');
  await expect(toastPg).toBeVisible();
  await expect(toastPg.locator('.doc-playground__code')).toContainText('toast.promise');

  await page.goto('/#/patterns/ai-agent-workspace');
  const aiPattern = page.locator('[data-pattern="ai-agent-workspace"]');
  await expect(aiPattern).toBeVisible();
  await expect(aiPattern.locator('.rd-code-block__stat--add')).toContainText('+1');
  await aiPattern.locator('.rd-plan-card').getByRole('button', { name: /批准执行/ }).click();
  await expect(aiPattern.locator('.rd-plan-card')).toHaveAttribute('data-status', 'done');

  // 6. Geometry audit & narrow-viewport check on #/assistant and #/overview (light & dark)
  for (const route of ['/#/assistant', '/#/overview']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    await page.waitForTimeout(100);
    for (const theme of ['light', 'dark']) {
      await page.evaluate(mode => { document.documentElement.dataset.rdTheme = mode; }, theme);
      await page.waitForTimeout(220);
      const findings = (await auditPage(page)).filter(item => item.rule !== 'Q05/min-font-size');
      expect(findings, `${route} (${theme} 1440x900) geometry audit`).toEqual([]);
      if (route === '/#/overview' && theme === 'light') {
        const primaryLink = page.locator('.overview-actions a.rd-button--primary');
        const softLink = page.locator('.overview-actions a.rd-button--soft');
        const nativeBtn = page.locator('.bento-controls-row button.rd-button--primary').first();
        await expect(primaryLink).toHaveCSS('color', 'rgb(255, 255, 255)');
        await expect(nativeBtn).toHaveCSS('font-weight', '500');
        const softMatchesBody = await softLink.evaluate(el => getComputedStyle(el).color === getComputedStyle(document.body).color);
        expect(softMatchesBody).toBe(false);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${route} (390x844) horizontal overflow`).toBeLessThanOrEqual(1);
  }
});

test('随包 radish-ui-audit 几何体检：检出多主按钮、卡片嵌套、文字裁切并尊重豁免标记', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.setContent(`<!doctype html><html><body style="margin:24px;font:14px/1.4 sans-serif">
    <div class="rd-dialog__footer" style="display:flex;gap:8px">
      <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px">立即发布</button>
      <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px">强制覆盖</button>
    </div>
    <section class="rd-card" style="padding:16px;margin-top:16px">
      <div class="rd-card" style="padding:12px">嵌套子卡</div>
    </section>
    <h3 class="rd-card__title" style="width:72px;white-space:nowrap;overflow:hidden;font-size:16px">这是一段没有省略号会被直接截断的长标题</h3>
    <h3 class="rd-card__title" style="width:72px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:16px">这是一段配置了省略号的正常截断标题</h3>
    <a class="rd-button rd-button--primary" style="display:inline-flex;align-items:center;height:34px;padding:0 12px;background:#157A5B;color:#111C18;margin-top:12px">深底深字误覆盖</a>
    <div data-rd-audit-ignore>
      <div class="rd-dialog__footer" style="display:flex;gap:8px">
        <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px">豁免按钮一</button>
        <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px">豁免按钮二</button>
      </div>
      <section class="rd-card"><div class="rd-card">豁免嵌套</div></section>
    </div>
  </body></html>`);

  const findings = await auditPage(page);
  const rules = findings.map((item) => item.rule);
  expect(rules).toContain('DR-02/multiple-primary-actions');
  expect(rules).toContain('DR-06/nested-card');
  expect(rules).toContain('layout/text-clipped');
  expect(rules).toContain('color/low-contrast-control');
  expect(findings.filter((item) => item.rule === 'DR-02/multiple-primary-actions')).toHaveLength(1);
  expect(findings.filter((item) => item.rule === 'DR-06/nested-card')).toHaveLength(1);
  const contrastFinding = findings.find((item) => item.rule === 'color/low-contrast-control');
  expect(contrastFinding?.severity).toBe('error');
  expect(contrastFinding?.message).toContain('深底深字误覆盖');
  const clipFinding = findings.find((item) => item.rule === 'layout/text-clipped');
  expect(clipFinding?.message).toContain('没有省略号');
  expect(clipFinding?.message).not.toContain('配置了省略号');

  // Clean layout with separate regions each having a single primary button produces 0 findings
  await page.setContent(`<!doctype html><html><body style="margin:24px;font:14px/1.4 sans-serif;background:#fff;color:#111C18">
    <header style="display:flex;gap:8px;margin-bottom:24px">
      <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px;background:#157A5B;color:#FFFFFF">新建</button>
      <button class="rd-button rd-button--ghost" style="height:34px;padding:0 12px;background:transparent;color:#52625B">导出</button>
    </header>
    <section class="rd-card" style="padding:16px">
      <h3 style="margin:0;font-size:16px">资源总览</h3>
      <footer class="rd-card__footer" style="margin-top:12px">
        <button class="rd-button rd-button--primary" style="height:34px;padding:0 12px;background:#157A5B;color:#FFFFFF">保存</button>
      </footer>
    </section>
  </body></html>`);
  const cleanFindings = await auditPage(page);
  expect(cleanFindings).toEqual([]);
});

test('模式页反模式改造对照（Before → After）视图切换与几何合规核对', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/patterns');
  const section = page.locator('.pattern-refactor');
  await expect(section).toBeVisible();
  await expect(section.locator('[data-refactor-panel="before"]')).toBeVisible();
  await expect(section.locator('[data-refactor-panel="after"]')).toBeVisible();

  // Switch to After only, verify Before hides and After passes audit with 0 DR-17/DR-02/DR-06/DR-12/clip findings
  await section.getByRole('radio', { name: '改造后' }).click();
  await expect(section.locator('[data-refactor-panel="before"]')).toHaveCount(0);
  await expect(section.locator('[data-refactor-panel="after"]')).toBeVisible();
  const afterFindings = (await auditPage(page)).filter(item => item.rule !== 'Q05/min-font-size');
  expect(afterFindings).toEqual([]);

  // Switch to Before only, verify anti-pattern specimen renders and stays isolated by data-rd-audit-ignore
  await section.getByRole('radio', { name: '改造前' }).click();
  await expect(section.locator('[data-refactor-panel="before"]')).toBeVisible();
  await expect(section.locator('[data-refactor-panel="after"]')).toHaveCount(0);
  await expect(section.locator('[data-refactor-panel="before"]')).toHaveAttribute('data-rd-audit-ignore', 'true');

  // Return to side-by-side and verify narrow 390px layout does not overflow horizontally
  await section.getByRole('radio', { name: '并排对照' }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
