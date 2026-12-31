import { test, expect } from './interaction-fixtures.mjs';

test('真实页面采用深化：Badge、ScrollArea、Statistic、Typography、Timeline、Popconfirm 与 Result', async ({ page }) => {
  // 1. Shell ScrollArea + catalog Badge & Kbd shortcut cap
  await page.goto('/#/overview');
  await expect(page.locator('.app-rail .rd-scroll-area')).toBeVisible();
  await expect(page.locator('.app-rail .rail-badge .rd-badge-sup')).toHaveText('71');
  await expect(page.locator('.app-rail .rail-kbd.rd-kbd')).toHaveText('⌘K');

  // 2. Overview Bento metrics use shared Statistic
  const stats = page.locator('.bento-metrics .rd-statistic');
  await expect(stats).toHaveCount(3);
  await expect(stats.nth(0)).toContainText('71');
  await expect(stats.nth(1)).toContainText('57 / 14');
  await expect(stats.nth(2)).toContainText('0');

  // 3. Platforms package coordinates use copyable TypographyText, support matrix uses Table, and FAQ uses Accordion
  await page.goto('/#/platforms');
  await expect(page.locator('.platforms-page .rd-table')).toBeVisible();
  const faqTrigger = page.locator('.platform-faq-card .rd-accordion__trigger').first();
  await expect(faqTrigger).toBeVisible();
  await faqTrigger.click();
  await expect(faqTrigger).toHaveAttribute('aria-expanded', 'true');
  const copyButtons = page.locator('.platform-detail-card .rd-typography__copy');
  await expect(copyButtons).toHaveCount(3);
  await copyButtons.nth(1).click();
  await expect(copyButtons.nth(1)).toHaveAttribute('data-copied', '');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('@radishintelligence/radish-ui-react');

  // 4. Changelog uses shared Timeline, Pagination, and TypographyParagraph without internal codes
  await page.goto('/#/changelog');
  await expect(page.locator('.changelog-timeline.rd-timeline')).toBeVisible();
  await expect(page.locator('.changelog-timeline .rd-timeline__item')).toHaveCount(5);
  await expect(page.locator('.changelog-pagination .rd-pagination')).toBeVisible();
  await expect(page.locator('.changelog-pagination .rd-pagination__summary')).toHaveText('共 18 条记录');
  await expect(page.locator('.changelog-note.rd-typography-paragraph')).toBeVisible();
  const changelogText = await page.locator('.changelog-timeline').innerText();
  expect(changelogText).not.toMatch(/F-04|F-05|P5-⑧|DR-18/);

  // 5. Settings restore-defaults uses inline Popconfirm before overwriting draft
  await page.goto('/#/settings');
  const pageSize = page.getByLabel('资源库每页条数');
  await pageSize.fill('10');
  await page.keyboard.press('Tab');
  await expect(page.getByText('有未保存的更改')).toBeVisible();
  const restoreBtn = page.getByRole('button', { name: '恢复默认' });
  await restoreBtn.click();
  const pop = page.locator('.rd-popconfirm');
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: '取消' }).click();
  await expect(pop).toBeHidden();
  await expect(pageSize).toHaveValue('10');
  await expect(restoreBtn).toBeFocused();
  await restoreBtn.click();
  await expect(pop).toBeVisible();
  await pop.getByRole('button', { name: '确认恢复' }).click();
  await expect(pop).toBeHidden();
  await expect(pageSize).toHaveValue('20');

  // 6. Resources status uses shared Badge
  await page.goto('/#/resources');
  await expect(page.locator('.resource-table .rd-badge-status').first()).toBeVisible();

  // 7. Missing document renders shared Result 404
  await page.goto('/#/document/missing-resource-id');
  const docResult = page.locator('.resource-state .rd-result');
  await expect(docResult).toBeVisible();
  await expect(docResult.locator('.rd-result__code')).toHaveText('404');
  await docResult.getByRole('link', { name: '返回资源库' }).click();
  await expect(page).toHaveURL(/#\/resources$/);
});

test('资源库本地数据损坏时渲染共享 Result 错误态并可恢复', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('radishui.resources.v1', '{invalid-json'));
  await page.goto('/#/resources');
  const resResult = page.locator('.resource-state .rd-result');
  await expect(resResult).toBeVisible();
  await expect(resResult).toContainText('资源未能载入');
  await resResult.getByRole('button', { name: '恢复演示数据' }).click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: '恢复' }).click();
  await expect(page.locator('.resource-table tbody tr').first()).toBeVisible();
});

test('资源库实战采用：DataTable 批量操作与列显隐、DateRangePicker 区间筛选与 Steps 分步新建向导', async ({ page }) => {
  await page.goto('/#/resources');
  const table = page.locator('.resource-table');
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr')).toHaveCount(12);

  // 1. Readonly row checkbox is disabled; selecting an editable draft row reveals batch bar
  await expect(table.getByRole('checkbox', { name: '选择此行 readonly-note' })).toBeDisabled();
  await table.getByRole('checkbox', { name: '选择此行 control-states' }).check();
  const batchBar = page.locator('.resource-batch-bar');
  await expect(batchBar).toBeVisible();
  await expect(batchBar).toContainText('已选 1 项');
  await batchBar.getByRole('button', { name: '标记已就绪' }).click();
  await expect(batchBar).toBeHidden();

  // 2. Column visibility reveals hidden Creator column
  await table.getByRole('button', { name: '显示或隐藏列' }).click();
  const colPop = page.locator('.rd-datatable__columns-popover');
  await expect(colPop).toBeVisible();
  await colPop.getByRole('checkbox', { name: '创建者' }).check();
  await expect(table.locator('thead')).toContainText('创建者');
  await page.keyboard.press('Escape');
  await expect(colPop).toBeHidden();

  // 3. DateRangePicker preset filters by updatedAt range
  await page.locator('.resource-date-filter').click();
  await page.locator('.rd-range-picker__preset', { hasText: '10 月底' }).click();
  await expect(page.locator('.rd-range-picker__popover')).toBeHidden();
  await expect(table.locator('tbody tr')).toHaveCount(5);
  await page.locator('.resource-date-filter').getByRole('button', { name: '清除' }).click();
  await expect(table.locator('tbody tr')).toHaveCount(12);

  // 3b. MultiSelect tag filter & ContextMenu right-click actions
  await page.locator('.resource-tag-filter').click();
  const tagMenu = page.locator('.rd-multiselect__content');
  await expect(tagMenu).toBeVisible();
  await tagMenu.locator('[role="option"]', { hasText: '发布' }).first().click();
  await page.keyboard.press('Escape');
  await expect(tagMenu).toBeHidden();
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await page.locator('.resource-tag-filter').getByRole('button', { name: '清除' }).click();
  await expect(table.locator('tbody tr')).toHaveCount(12);
  await table.locator('.resource-select').first().click({ button: 'right' });
  const ctxMenu = page.locator('.rd-context-menu');
  await expect(ctxMenu).toBeVisible();
  await expect(ctxMenu).toContainText('版本信息');
  await page.keyboard.press('Escape');
  await expect(ctxMenu).toBeHidden();

  // 4. Steps guided create wizard: validation error -> back preserves draft -> create persists
  await page.locator('.page-menu').click();
  await page.getByRole('menuitem', { name: '分步新建向导' }).click();
  const wizard = page.getByRole('dialog', { name: '分步新建向导' });
  await expect(wizard).toBeVisible();
  await wizard.getByRole('button', { name: '下一步' }).click();
  await expect(wizard.getByRole('alert')).toHaveText('请输入资源名称。');
  await expect(wizard.locator('.rd-steps__item[data-status="error"]')).toHaveCount(1);
  await wizard.getByLabel('资源名称').fill('向导新建规范');
  await wizard.getByRole('button', { name: '下一步' }).click();
  await expect(wizard.locator('li[aria-current="step"]')).toContainText('标签与状态');
  await wizard.getByRole('button', { name: '下一步' }).click();
  await expect(wizard.locator('dl.rd-description-list')).toContainText('向导新建规范');
  await wizard.getByRole('button', { name: '上一步' }).click();
  await wizard.getByRole('button', { name: '下一步' }).click();
  await wizard.getByRole('button', { name: '确认创建' }).click();
  await expect(wizard).toBeHidden();
  await expect(table.locator('tbody')).toContainText('向导新建规范');
});
