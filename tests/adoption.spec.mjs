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
  await expect(stats.nth(1)).toContainText('50 / 21');
  await expect(stats.nth(2)).toContainText('0');

  // 3. Platforms package coordinates use copyable TypographyText
  await page.goto('/#/platforms');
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
  await expect(page.locator('.changelog-pagination .rd-pagination__summary')).toHaveText('共 16 条记录');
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
