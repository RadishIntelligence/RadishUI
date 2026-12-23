import { test, expect } from '@playwright/test';

// Browser-level regression assertions for the generated component site. Each test drives
// a shipped page; shared-component keyboard and focus rules come from the behavior
// declarations in component-behavior.ts, so an implementation change that breaks a
// documented rule fails here instead of only in a one-off probe.

async function openComponent(page, id) {
  await page.goto(`/#/components/${id}`);
  const root = page.locator(`[data-component="${id}"]`);
  await expect(root).toBeVisible();
  return root;
}

const example = (root, id) => root.locator(`[data-example="${id}"]`);

test('模式目录、详情深链与窄屏目录', async ({ page }) => {
  await page.goto('/#/patterns');
  await expect(page.getByRole('heading', { level: 1, name: '模式' })).toBeVisible();
  await expect(page.locator('a.catalog-card[href^="#/patterns/"]')).toHaveCount(4);
  await expect(page.locator('.catalog-group')).toHaveCount(3);
  await expect(page.locator('a.catalog-card[href="#/patterns/resource-browser"]')).toBeVisible();
  await page.goto('/#/patterns/resource-browser');
  const root = page.locator('[data-pattern="resource-browser"]');
  await expect(root).toBeVisible();
  await expect(root.locator('.component-doc__outline a')).toHaveCount(7);
  await root.getByRole('link', { name: '示例', exact: true }).click();
  await expect(page).toHaveURL(/#\/patterns\/resource-browser\/doc-example$/);
  await expect.poll(() => page.locator('#doc-example').evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(400);
  await page.goto('/#/patterns/resource-browser/doc-example');
  await expect(page).toHaveURL(/#\/patterns\/resource-browser\/doc-example$/);
  await expect(page.locator('[data-pattern="resource-browser"]')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/patterns/resource-browser');
  await expect(root.locator('.component-doc__aside')).toBeHidden();
  await page.getByRole('button', { name: '本页内容' }).click();
  const drawer = page.locator('.component-doc__outline-drawer');
  await expect(drawer).toBeVisible();
  await page.waitForTimeout(300);
  const statesLink = drawer.getByRole('link', { name: '状态', exact: true });
  await statesLink.scrollIntoViewIfNeeded();
  await statesLink.click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/#\/patterns\/resource-browser\/doc-states$/);
});

test('模式示例：资源筛选空态与详情抽屉', async ({ page }) => {
  await page.goto('/#/patterns/resource-browser');
  const sample = page.locator('[data-pattern="resource-browser"] [data-example="browse"]');
  const search = sample.getByLabel('搜索资源');
  await search.fill('不存在的资源');
  await expect(sample.getByRole('heading', { name: '没有匹配的资源' })).toBeVisible();
  await sample.getByRole('button', { name: '清除筛选', exact: true }).click();
  await expect(sample.getByRole('table')).toBeVisible();
  const trigger = sample.getByRole('button', { name: '查看', exact: true }).first();
  await trigger.click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('发布检查清单');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('模式示例：设置表单未保存与已保存状态', async ({ page }) => {
  await page.goto('/#/patterns/settings-form');
  const sample = page.locator('[data-pattern="settings-form"] [data-example="dirty-save"]');
  const status = sample.locator('[role="status"]');
  const save = sample.getByRole('button', { name: '保存', exact: true });
  await expect(status).toHaveText('所有更改已保存');
  await expect(save).toBeDisabled();
  await sample.getByRole('switch').click();
  await expect(status).toHaveText('有未保存的更改');
  await expect(save).toBeEnabled();
  await save.click();
  await expect(status).toHaveText('所有更改已保存');
  await expect(save).toBeDisabled();
});

test('模式示例：新建资源对话框与破坏性确认', async ({ page }) => {
  await page.goto('/#/patterns/create-resource-dialog');
  const createSample = page.locator('[data-pattern="create-resource-dialog"] [data-example="create"]');
  const opener = createSample.getByRole('button', { name: '新建资源', exact: true });
  await opener.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const name = dialog.getByLabel('资源名称');
  await expect(name).toBeFocused();
  await dialog.getByRole('button', { name: '创建', exact: true }).click();
  await expect(dialog.getByText('请输入资源名称。')).toBeVisible();
  await expect(name).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  await page.goto('/#/patterns/destructive-confirmation');
  const confirmSample = page.locator('[data-pattern="destructive-confirmation"] [data-example="confirm-delete"]');
  const deleteTrigger = confirmSample.getByRole('button', { name: '删除资源', exact: true });
  await deleteTrigger.click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: '取消', exact: true }).click();
  await expect(confirm).toBeHidden();
  await expect(deleteTrigger).toBeFocused();
  await deleteTrigger.click();
  await confirm.getByRole('button', { name: '删除', exact: true }).click();
  await expect(confirmSample.locator('.rd-alert--success')).toContainText('发布检查清单已删除。');
});


async function componentIds(page) {
  await page.goto('/#/catalog');
  await page.waitForFunction(() => document.querySelectorAll('a.catalog-card[href^="#/components/"]').length === 70);
  const hrefs = await page.locator('a.catalog-card[href^="#/components/"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  return [...new Set(hrefs.map(href => href.replace('#/components/', '')))];
}

test('Button 的 loading 保留焦点，disabled 不可交互', async ({ page }) => {
  const root = await openComponent(page, 'button');
  const states = example(root, 'states');
  const loading = states.getByRole('button', { name: '保存中' });
  await expect(loading).toHaveAttribute('aria-busy', 'true');
  await expect(loading).toHaveAttribute('aria-disabled', 'true');
  await expect(loading).not.toHaveAttribute('disabled');
  await loading.focus();
  await page.keyboard.press('Enter');
  await expect(loading).toBeFocused();
  await expect(states.getByRole('button', { name: '不可用' })).toBeDisabled();
});

test('Tabs 方向键切换并跳过禁用项', async ({ page }) => {
  const root = await openComponent(page, 'tabs');
  const tabs = example(root, 'disabled');
  const list = tabs.getByRole('tablist', { name: '带禁用项的标签组' });
  const overview = list.getByRole('tab', { name: '概览' });
  const history = list.getByRole('tab', { name: '历史' });
  const locked = list.getByRole('tab', { name: '不可用' });
  await expect(overview).toHaveAttribute('aria-selected', 'true');
  await expect(locked).toBeDisabled();
  await overview.focus();
  await page.keyboard.press('ArrowRight');
  await expect(history).toBeFocused();
  await expect(history).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowRight');
  await expect(overview).toBeFocused();
  await expect(overview).toHaveAttribute('aria-selected', 'true');
  await expect(locked).toHaveAttribute('aria-selected', 'false');
});

test('Select 键盘选择、受控值同步与 Escape 回焦', async ({ page }) => {
  const root = await openComponent(page, 'select');
  const basic = example(root, 'basic').locator('.doc-preview');
  // Radix hides the page content from assistive technology while the popup is open,
  // so the trigger is addressed by its DOM role instead of the accessible-role engine.
  const trigger = basic.locator('[role="combobox"]');
  const listbox = page.getByRole('listbox');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(listbox).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(listbox).toBeHidden();
  await expect(trigger).toContainText('文档');
  await expect(basic).toContainText('当前值：document');
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(listbox).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(listbox).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('ToggleGroup 单选方向键同步选中', async ({ page }) => {
  const root = await openComponent(page, 'toggle-group');
  const single = example(root, 'single');
  const items = single.getByRole('radiogroup', { name: '视图' }).getByRole('radio');
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toHaveAttribute('aria-checked', 'true');
  await items.nth(0).focus();
  await page.keyboard.press('ArrowRight');
  await expect(items.nth(1)).toBeFocused();
  await expect(items.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(items.nth(0)).toHaveAttribute('aria-checked', 'false');
});

test('Dialog 初始焦点与 Escape 回焦', async ({ page }) => {
  const root = await openComponent(page, 'dialog');
  const focusDemo = example(root, 'focus');
  const trigger = focusDemo.getByRole('button', { name: '重命名资源' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: '重命名资源' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: '资源名称' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('Checkbox 与 Switch 的键盘切换', async ({ page }) => {
  const checkboxRoot = await openComponent(page, 'checkbox');
  const checkbox = example(checkboxRoot, 'basic').getByRole('checkbox', { name: '接收发布通知' });
  await expect(checkbox).not.toBeChecked();
  await checkbox.focus();
  await page.keyboard.press('Space');
  await expect(checkbox).toBeChecked();
  const switchRoot = await openComponent(page, 'switch');
  const toggle = example(switchRoot, 'basic').getByRole('switch', { name: '接收通知' });
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
});

test('复制按钮取到纯文本源码', async ({ page }) => {
  await openComponent(page, 'button');
  const block = page.locator('.doc-code').first();
  const paddingTop = await block.locator('pre').evaluate(element => parseFloat(getComputedStyle(element).paddingTop));
  expect(paddingTop).toBeLessThanOrEqual(16);
  const source = await block.locator('pre code').evaluate(element => element.textContent);
  const copyButton = block.locator('.doc-copy');
  await copyButton.click();
  await expect(copyButton).toHaveAttribute('aria-label', '已复制');
  await expect(copyButton).toHaveAttribute('data-copied', 'true');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
});

test.describe('强制颜色', () => {
  test.use({ forcedColors: 'active' });

  test('分页当前页与标签选中保留系统色轮廓', async ({ page }) => {
    const pagination = await openComponent(page, 'pagination');
    const current = example(pagination, 'basic').locator('.rd-pagination__number[aria-current="page"]').first();
    const outline = await current.evaluate(element => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: style.outlineWidth };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBe('2px');
    const tabs = await openComponent(page, 'tabs');
    const active = example(tabs, 'basic').locator('.rd-tab[data-state="active"]').first();
    const before = await active.evaluate(element => getComputedStyle(element, '::before').borderTopWidth);
    expect(before).toBe('2px');
  });
});

test('全部组件页可加载，结构、行为表与高亮齐全', async ({ page }) => {
  test.setTimeout(120_000);
  const ids = await componentIds(page);
  expect(ids.length).toBe(70);
  const failures = [];
  for (const id of ids) {
    const errors = [];
    const onError = error => errors.push(String(error));
    page.on('pageerror', onError);
    await page.goto(`/#/components/${id}`);
    const root = page.locator(`[data-component="${id}"]`);
    try {
      await expect(root).toBeVisible({ timeout: 15_000 });
    } catch {
      failures.push(`${id}: 页面未渲染`);
    }
    if (await root.count() === 0) { page.off('pageerror', onError); continue; }
    const structure = await root.evaluate(node => {
      const examples = node.querySelectorAll('[data-example]').length;
      const playgrounds = node.querySelectorAll('[data-playground]').length;
      return {
        examples,
        playgrounds,
        apiRows: node.querySelectorAll('.doc-api tbody tr').length,
        behaviorRows: node.querySelectorAll('.doc-behavior tbody tr').length,
        copyButtons: node.querySelectorAll('.doc-code button').length,
        outlineLinks: node.querySelectorAll('.component-doc__aside .rd-toc a').length,
        sections: ['doc-import', 'doc-examples', 'doc-api', 'doc-keyboard'].filter(section => node.querySelector(`#${section}`)).length,
        importCode: node.querySelector('.doc-section[aria-labelledby="doc-import"] .doc-code pre code')?.textContent?.trim() ?? '',
        related: node.querySelectorAll('.doc-related__link').length,
      };
    });
    if (!structure.importCode.startsWith('import')) failures.push(`${id}: 导入代码缺失`);
    if (structure.examples < 3) failures.push(`${id}: 示例 ${structure.examples} 个`);
    if (structure.apiRows < 2) failures.push(`${id}: API ${structure.apiRows} 行`);
    if (structure.behaviorRows < 3) failures.push(`${id}: 行为表 ${structure.behaviorRows} 行`);
    if (structure.sections !== 4) failures.push(`${id}: 章节 ${structure.sections}/4`);
    if (structure.copyButtons !== structure.examples + 1 + structure.playgrounds) failures.push(`${id}: 复制按钮 ${structure.copyButtons} 个`);
    const expectedOutline = (structure.related > 0 ? 5 : 4) + structure.playgrounds;
    if (structure.outlineLinks !== expectedOutline) failures.push(`${id}: 目录 ${structure.outlineLinks} 项`);
    const unhighlighted = await page.locator('.doc-code pre code').evaluateAll(nodes => nodes.filter(node => !node.querySelector('span[class^="tok-"]')).length);
    if (unhighlighted) failures.push(`${id}: ${unhighlighted} 个代码块无高亮`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) failures.push(`${id}: 1440 页面横向溢出`);
    // Reflow the same loaded page at 390 instead of loading every page a second time;
    // halving navigations keeps the long loop within headless Chrome's memory budget.
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (mobileOverflow) failures.push(`${id}: 390 页面横向溢出`);
    await page.setViewportSize({ width: 1440, height: 900 });
    if (errors.length) failures.push(`${id}: ${errors.join(' | ')}`);
    page.off('pageerror', onError);
  }
  expect(failures).toEqual([]);
});

test('暗色代表页无横向溢出并应用暗色主题', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ colorScheme: 'dark' });
  const targets = [
    ['#/components/button', '[data-component="button"]'],
    ['#/components/table', '[data-component="table"]'],
    ['#/components/description-list', '[data-component="description-list"]'],
    ['#/patterns', '.patterns-page'],
    ['#/patterns/resource-browser', '[data-pattern="resource-browser"]'],
    ['#/resources', '.resources-page'],
    ['#/changelog', '.changelog-page'],
    ['#/icons', '.icons-page'],
    ['#/search', '.search-page'],
  ];
  const failures = [];
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const [hash, selector] of targets) {
      const errors = [];
      const onError = error => errors.push(String(error));
      page.on('pageerror', onError);
      await page.goto(`/${hash}`);
      try {
        await expect(page.locator(selector)).toBeVisible({ timeout: 15_000 });
      } catch {
        failures.push(`${width} ${hash}: 页面未渲染`);
        page.off('pageerror', onError);
        continue;
      }
      const state = await page.evaluate(() => ({
        theme: document.documentElement.dataset.rdTheme,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      }));
      if (state.theme !== 'dark') failures.push(`${width} ${hash}: 主题 ${state.theme}`);
      if (state.overflow) failures.push(`${width} ${hash}: 横向溢出`);
      if (errors.length) failures.push(`${width} ${hash}: ${errors.join(' | ')}`);
      page.off('pageerror', onError);
    }
  }
  expect(failures).toEqual([]);
});

test('组件页目录跳转章节并保持当前项', async ({ page }) => {
  const root = await openComponent(page, 'description-list');
  const outline = root.locator('.component-doc__aside .rd-toc');
  await expect(outline).toBeVisible();
  await expect(outline.getByRole('link')).toHaveCount(5);
  await expect(outline.getByRole('link', { name: '导入' })).toHaveAttribute('aria-current', 'location');
  await outline.getByRole('link', { name: 'API' }).click();
  await expect(page).toHaveURL(/#\/components\/description-list\/doc-api$/);
  await expect(outline.getByRole('link', { name: 'API' })).toHaveAttribute('aria-current', 'location');
  await expect.poll(() => page.locator('#doc-api').evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(400);
  await page.reload();
  await expect(page.locator('[data-component="description-list"]')).toBeVisible();
  await expect(page.locator('#doc-api')).toBeVisible();
  await expect(page.locator('.component-doc__aside .rd-toc a[aria-current="location"]')).toHaveText('API');
});

test('组件页窄屏目录使用抽屉并跳转章节', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openComponent(page, 'description-list');
  await expect(page.locator('.component-doc__aside')).toBeHidden();
  const trigger = page.locator('.component-doc__outline-trigger');
  await expect(trigger).toBeVisible();
  await trigger.click();
  const drawer = page.locator('.component-doc__outline-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole('link')).toHaveCount(5);
  await drawer.getByRole('link', { name: '键盘与可访问性' }).click();
  await expect(drawer).toBeHidden();
  await expect(page).toHaveURL(/#\/components\/description-list\/doc-keyboard$/);
  await expect.poll(() => page.locator('#doc-keyboard').evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(400);
});


test('站点搜索按类型分组、可跳转并在窄屏保持无溢出', async ({ page }) => {
  await page.goto('/#/search');
  await expect(page.getByRole('heading', { level: 1, name: '搜索' })).toBeVisible();
  await expect(page.locator('.search-summary-card')).toHaveCount(5);
  await expect(page.locator('.search-count')).toHaveText('共 131 个条目');
  const input = page.getByLabel('搜索站点');
  await input.fill('button');
  await expect(page.locator('.search-count')).toHaveText('3 个结果');
  await expect(page.locator('.search-group')).toHaveCount(2);
  await expect(page.locator('.search-result')).toHaveCount(3);
  await page.keyboard.press('Tab');
  await expect(page.locator('.search-result').first()).toBeFocused();
  await page.locator('.search-result', { hasText: 'Button' }).first().click();
  await expect(page).toHaveURL(/#\/components\/button$/);
  await expect(page.locator('[data-component="button"]')).toBeVisible();

  await page.goto('/#/search');
  await page.getByLabel('搜索站点').fill('ArrowLeft');
  await expect(page.locator('.search-count')).toHaveText('1 个结果');
  await expect(page.locator('.search-result')).toHaveCount(1);
  await page.locator('.search-result', { hasText: 'ArrowLeft' }).click();
  await expect(page).toHaveURL(/#\/icons$/);
  await expect(page.getByRole('heading', { level: 1, name: '图标参考' })).toBeVisible();

  await page.goto('/#/search');
  const search = page.getByLabel('搜索站点');
  await search.fill('没有这个条目');
  await expect(page.locator('.search-empty')).toHaveText('没有匹配的条目。');
  await search.fill('');
  await expect(page.locator('.search-summary-card')).toHaveCount(5);

  // The retired single-page reference redirects to the catalog.
  await page.goto('/#/components');
  await expect(page.getByRole('heading', { level: 1, name: '组件目录' })).toBeVisible();
  await expect(page).toHaveURL(/#\/catalog$/);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/search');
  await search.fill('表单');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow, '搜索页在 390 下横向溢出').toBe(false);
});

test('变更记录页展示当前版本并链接到组件页', async ({ page }) => {
  await page.goto('/#/changelog');
  await expect(page.getByRole('heading', { level: 1, name: '变更记录' })).toBeVisible();
  await expect(page.locator('.changelog-version')).toContainText('工作区最新 / next');
  await expect(page.locator('.changelog-version')).toContainText('v26.12.1');
  const releaseLink = page.locator('.changelog-version a[href="https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.1-release"]');
  await expect(releaseLink).toBeVisible();
  await releaseLink.focus();
  await expect(releaseLink).toBeFocused();
  const entries = page.locator('.changelog-entry');
  await expect(entries).toHaveCount(8);
  await expect(entries.first()).toContainText('2026-12-02');
  const componentLink = page.locator('.changelog-entry a[href="#/components/description-list"]').first();
  await expect(componentLink).toBeVisible();
  await componentLink.click();
  await expect(page).toHaveURL(/#\/components\/description-list$/);
  await expect(page.locator('[data-component="description-list"]')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/changelog');
  await expect(page.locator('.changelog-page')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow, '变更记录页在 390 下横向溢出').toBe(false);
  await expect(page.locator('.changelog-entry')).toHaveCount(8);
});

test('图标参考页可搜索、点击复制多种格式且窄屏无溢出', async ({ page }) => {
  await page.goto('/#/icons');
  await expect(page.getByRole('heading', { level: 1, name: '图标参考' })).toBeVisible();
  await expect(page.locator('.icons-usage')).toContainText('lucide-react');
  await expect(page.locator('.icons-usage .doc-code code .tok-k').first()).toBeVisible();
  const cards = page.locator('.icon-card');
  await expect(cards).toHaveCount(38);
  const search = page.getByLabel('搜索图标');
  await search.fill('arrow');
  await expect(cards).toHaveCount(3);
  await expect(page.locator('.icons-count')).toHaveText('共 3 个图标');
  await search.fill('没有这个图标');
  await expect(page.locator('.icons-empty')).toHaveText('没有匹配的图标。');
  await search.fill('');
  await expect(cards).toHaveCount(38);
  const firstTile = cards.first().locator('.icon-tile');
  await firstTile.click();
  await expect(firstTile).toContainText('已复制');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^import \{ [A-Za-z0-9]+ \} from 'lucide-react';$/);
  await page.getByRole('radio', { name: 'JSX' }).click();
  await firstTile.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<[A-Za-z0-9]+ size=\{18\} aria-hidden="true" \/>$/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/icons');
  await expect(page.locator('.icons-page')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow, '图标参考页在 390 下横向溢出').toBe(false);
});

test('窄屏组件页无页面级横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ['button', 'select', 'form', 'table']) {
    await openComponent(page, id);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    expect(overflow, `${id} 在 390 下横向溢出`).toBe(false);
  }
});

test('Form 提交前校验并把焦点移到首个错误字段', async ({ page }) => {
  const root = await openComponent(page, 'form');
  const basic = example(root, 'basic');
  const input = basic.getByRole('textbox');
  const submit = basic.getByRole('button', { name: '创建资源' });
  await submit.click();
  await expect(input).toBeFocused();
  await expect(basic.getByRole('alert')).toHaveText('请输入资源名称。');
  await input.fill('发布检查清单');
  await expect(basic.getByRole('alert')).toHaveCount(0);
  await submit.click();
  await expect(basic).toContainText('已创建：发布检查清单');
});

test('Form 多个错误时聚焦 DOM 顺序中的第一个字段', async ({ page }) => {
  const root = await openComponent(page, 'form');
  const focusOrder = example(root, 'focus-order');
  const name = focusOrder.getByRole('textbox').first();
  await focusOrder.getByRole('button', { name: '保存' }).click();
  await expect(name).toBeFocused();
  await expect(focusOrder.getByRole('alert')).toHaveCount(2);
});



test('Empty 组件页与目录 / 资源空态采用', async ({ page }) => {
  const root = await openComponent(page, 'empty');
  await expect(example(root, 'basic').locator('.rd-empty__title')).toHaveText('没有匹配的资源');
  await expect(example(root, 'basic').locator('.rd-empty__icon')).toHaveAttribute('aria-hidden', 'true');
  await expect(example(root, 'inline').locator('.rd-empty')).toHaveAttribute('data-align', 'start');
  await expect(example(root, 'fill').locator('.rd-empty')).toHaveAttribute('data-fill', 'true');
  await page.goto('/#/catalog');
  await page.getByLabel('搜索组件').fill('没有这个组件');
  await expect(page.locator('.rd-empty__title')).toHaveText('没有匹配的组件。');
  await page.getByRole('button', { name: '清空输入' }).click();
  await expect(page.locator('a.catalog-card')).toHaveCount(70);
  await page.goto('/#/resources');
  await page.getByLabel('搜索资源').fill('没有这个资源');
  await expect(page.locator('.rd-empty__title')).toHaveText('没有匹配的资源');
  await page.getByRole('button', { name: '清除筛选' }).click();
  await expect(page.locator('.resource-table tbody tr').first()).toBeVisible();
});

test('组件状态标注区分内部稳定与预览', async ({ page }) => {
  await page.goto('/#/catalog');
  const previewCard = page.locator('a.catalog-card[href="#/components/accordion"]');
  await expect(previewCard.locator('.catalog-card__status')).toHaveText('预览');
  await expect(page.locator('a.catalog-card[href="#/components/button"] .catalog-card__status')).toHaveCount(0);
  await expect(page.locator('.catalog-footnote')).toContainText('41 个条目已由站内真实页面采用');
  await expect(page.locator('.catalog-footnote')).toContainText('29 个条目仅有组件页示例');
  const stable = await openComponent(page, 'button');
  await expect(stable.locator('.component-doc__status')).toHaveText('内部稳定');
  await expect(stable.locator('.component-doc__status-note')).toHaveCount(0);
  const preview = await openComponent(page, 'accordion');
  await expect(preview.locator('.component-doc__status')).toHaveText('预览');
  await expect(preview.locator('.component-doc__status-note')).toContainText('仅有组件页示例');
  await page.goto('/#/changelog');
  await expect(page.locator('.changelog-version')).toContainText('41 个内部稳定');
  await expect(page.locator('.changelog-version')).toContainText('29 个预览');
});

test('InputNumber 方向键、失焦钳制与 Tab 顺序', async ({ page }) => {
  const root = await openComponent(page, 'input-number');
  const basic = example(root, 'basic');
  const number = basic.getByRole('spinbutton');
  await expect(number).toHaveAttribute('aria-valuenow', '3');
  await number.focus();
  await page.keyboard.press('ArrowUp');
  await expect(number).toHaveValue('4');
  await expect(basic).toContainText('当前数量：4');
  await number.fill('99');
  await page.keyboard.press('Tab');
  await expect(number).toHaveValue('10');
  await expect(number).toHaveAttribute('aria-valuenow', '10');
  await expect(basic.getByRole('button', { name: '增加数量' })).toBeDisabled();
  await expect(basic.getByRole('button', { name: '减少数量' })).toBeEnabled();
  await number.focus();
  await page.keyboard.press('Tab');
  expect(await page.evaluate(() => document.activeElement?.className ?? '')).not.toContain('rd-input-number__controls');

  const step = example(root, 'step').getByRole('spinbutton');
  await expect(step).toHaveValue('12.5');
  await step.focus();
  await page.keyboard.press('ArrowUp');
  await expect(step).toHaveValue('13');
  await expect(example(root, 'step')).toContainText('当前价格：13.0');
  await expect(example(root, 'field').getByRole('alert')).toHaveText('每页条数需在 5–50 之间。');
});

test('设置页每页条数保存后由资源库分页消费', async ({ page }) => {
  await page.goto('/#/settings');
  // 标签与右侧控件、底部状态与按钮应保持同一水平中线。
  for (const field of await page.locator('.preference-field:has(> .rd-label)').all()) {
    const labelBox = await field.locator('> .rd-label').boundingBox();
    const controlBox = await field.locator('> .rd-radio-group, > .rd-input-number, > .rd-switch').boundingBox();
    expect(Math.abs((labelBox.y + labelBox.height / 2) - (controlBox.y + controlBox.height / 2))).toBeLessThanOrEqual(2);
  }
  const statusBox = await page.locator('.dirty-indicator').boundingBox();
  const saveBox = await page.getByRole('button', { name: '保存更改' }).boundingBox();
  expect(Math.abs((statusBox.y + statusBox.height / 2) - (saveBox.y + saveBox.height / 2))).toBeLessThanOrEqual(2);
  await page.getByRole('tab', { name: '阅读' }).click();
  for (const field of await page.locator('.preference-field:has(> .rd-label)').all()) {
    const labelBox = await field.locator('> .rd-label').boundingBox();
    const controlBox = await field.locator('> .rd-radio-group, > .rd-switch').boundingBox();
    expect(Math.abs((labelBox.y + labelBox.height / 2) - (controlBox.y + controlBox.height / 2))).toBeLessThanOrEqual(2);
  }
  await page.getByRole('tab', { name: '外观' }).click();
  // 收起侧栏后宽 56px，导航与账号按钮保持 36px 正方形 / 圆形比例。
  await page.getByRole('button', { name: '收起侧栏' }).click();
  const railBox = await page.locator('.app-rail').boundingBox();
  const activeLinkBox = await page.locator('.app-rail .rail-link.is-active').boundingBox();
  const accountBox = await page.locator('.app-rail .account-switch').boundingBox();
  expect(Math.round(railBox.width)).toBe(56);
  expect(Math.round(activeLinkBox.width)).toBe(36);
  expect(Math.round(activeLinkBox.height)).toBe(36);
  expect(Math.round(accountBox.width)).toBe(36);
  expect(Math.round(accountBox.height)).toBe(36);
  await page.getByRole('button', { name: '展开侧栏' }).click();
  const input = page.getByLabel('资源库每页条数');
  await expect(input).toHaveValue('20');
  await input.fill('5');
  await page.keyboard.press('Tab');
  await page.getByRole('button', { name: '保存更改' }).click();
  await expect(page.getByText('所有更改已保存')).toBeVisible();
  await page.goto('/#/resources');
  await expect(page.locator('.resource-table tbody tr')).toHaveCount(5);
});

test('version 2 偏好迁移到 v3 并补默认每页条数', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('radishui.preferences.v1', JSON.stringify({
    version: 2,
    data: { theme: 'dark', locale: 'zh-CN', density: 'compact', fontSize: 'standard', showToc: true, lineHeight: 'standard', notifications: true },
  })));
  await page.goto('/#/settings');
  await expect(page.locator('html')).toHaveAttribute('data-rd-theme', 'dark');
  const input = page.getByLabel('资源库每页条数');
  await expect(input).toHaveValue('20');
  await input.fill('5');
  await page.keyboard.press('Tab');
  await page.getByRole('button', { name: '保存更改' }).click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('radishui.preferences.v1')));
  expect(stored.version).toBe(3);
  expect(stored.data.pageSize).toBe(5);
});

test('Upload 文件选择、校验与移除', async ({ page }) => {
  const root = await openComponent(page, 'upload');
  const basic = example(root, 'basic');
  await basic.locator('input[type="file"]').setInputFiles([
    { name: 'notes.md', mimeType: 'text/markdown', buffer: Buffer.from('# Notes') },
    { name: 'readme.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
  ]);
  await expect(basic.getByText('notes.md')).toBeVisible();
  await expect(basic.getByText('readme.txt')).toBeVisible();
  await basic.getByRole('button', { name: '移除附件 notes.md' }).click();
  await expect(basic.getByText('notes.md')).toHaveCount(0);
  await expect(basic.getByText('readme.txt')).toBeVisible();

  const validation = example(root, 'validation');
  const picker = validation.locator('input[type="file"]');
  await picker.setInputFiles({ name: 'bad.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x') });
  await expect(validation.getByRole('alert')).toHaveText('只支持 .md / .txt / .pdf 文件。');
  await picker.setInputFiles({ name: 'big.txt', mimeType: 'text/plain', buffer: Buffer.alloc(1024 * 1024 + 1) });
  await expect(validation.getByRole('alert')).toHaveText('单个附件不能超过 1 MB。');
  await picker.setInputFiles({ name: 'ok.md', mimeType: 'text/markdown', buffer: Buffer.from('# ok') });
  await expect(validation.getByText('ok.md')).toBeVisible();

  const progress = example(root, 'progress');
  await expect(progress.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '64');
  await expect(progress.locator('.rd-upload[data-disabled]')).toBeVisible();
});

test('工作台资源新建表单校验与提交', async ({ page }) => {
  await page.goto('/#/resources');
  await page.getByRole('button', { name: '新建资源' }).click();
  const dialog = page.getByRole('dialog', { name: '新建资源' });
  await expect(dialog).toBeVisible();
  const name = dialog.getByRole('textbox', { name: '资源名称' });
  await expect(name).toBeFocused();
  await dialog.getByRole('button', { name: '创建资源' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('请输入资源名称。');
  await expect(name).toBeFocused();
  await name.fill('浏览器断言资源');
  await dialog.getByRole('button', { name: '创建资源' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('table').getByText('浏览器断言资源')).toBeVisible();
});

test('工作台文档编辑表单校验与保存', async ({ page }) => {
  await page.goto('/#/document/button-guidelines');
  await page.getByRole('button', { name: '编辑文档' }).click();
  const title = page.getByRole('textbox', { name: '文档标题' });
  await title.fill('');
  await page.getByRole('button', { name: '保存文档' }).click();
  await expect(page.getByRole('alert')).toHaveText('请输入文档标题。');
  await expect(title).toBeFocused();
  await title.fill('Button 使用规范（回归）');
  await page.getByRole('button', { name: '保存文档' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Button 使用规范（回归）' })).toBeVisible();
});

test('DescriptionList 使用原生 dl 语义并承接工作台详情', async ({ page }) => {
  const root = await openComponent(page, 'description-list');
  const list = example(root, 'basic').locator('dl.rd-description-list');
  await expect(list).toBeVisible();
  await expect(list.locator('dt')).toHaveCount(4);
  await expect(list.locator('dd')).toHaveCount(4);
  await expect(list.locator('dt').first()).toHaveText('类型');
  await expect(list.locator('dd').first()).toHaveText('文档');
  await expect(example(root, 'values').locator('.doc-preview').getByText('已发布')).toBeVisible();
  await page.goto('/#/resources');
  await page.locator('.resource-select').first().click();
  const detail = page.locator('.resource-detail');
  await expect(detail.locator('dl.rd-description-list dt')).toHaveCount(5);
});

test('Drawer 底部编排共用同一合同并保持焦点回焦', async ({ page }) => {
  const root = await openComponent(page, 'drawer');
  const bottom = example(root, 'bottom');
  const trigger = bottom.getByRole('button', { name: '打开底部抽屉' });
  await trigger.click();
  const sheet = page.locator('.rd-drawer--bottom');
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(400);
  const box = await sheet.boundingBox();
  const viewport = page.viewportSize();
  expect(box.y + box.height).toBeCloseTo(viewport.height, 0);
  expect(box.width).toBeLessThan(viewport.width - 32);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('工作台窄屏资源详情使用底部抽屉', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/resources');
  const select = page.locator('.resource-mobile-select').first();
  await select.click();
  const sheet = page.locator('.rd-drawer--bottom');
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(400);
  const box = await sheet.boundingBox();
  expect(box.y + box.height).toBeCloseTo(844, 0);
  expect(Math.round(box.width)).toBe(390);
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(select).toBeFocused();
});

test('工作台 800–1099 资源详情保持侧向抽屉', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto('/#/resources');
  await page.getByRole('table').getByRole('button').first().click();
  const side = page.locator('.rd-drawer:not(.rd-drawer--bottom)');
  await expect(side).toBeVisible();
  await expect(page.locator('.rd-drawer--bottom')).toHaveCount(0);
  await page.waitForTimeout(400);
  const box = await side.boundingBox();
  expect(page.viewportSize().width - (box.x + box.width)).toBeCloseTo(8, 0);
  await page.keyboard.press('Escape');
  await expect(side).toBeHidden();
});

test('英文语言下目录、组件页与搜索使用英文文案', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('radishui.preferences.v1', JSON.stringify({
    version: 3,
    data: { theme: 'light', locale: 'en', density: 'standard', fontSize: 'standard', showToc: true, lineHeight: 'standard', notifications: true, pageSize: 20 },
  })));
  const chinese = /[\u4e00-\u9fff]/;
  await page.goto('/#/catalog');
  await expect(page.getByRole('heading', { level: 1, name: 'Component catalog' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const buttonCard = page.locator('a.catalog-card[href="#/components/button"]');
  await expect(buttonCard.locator('.catalog-card__group')).toHaveCount(0);
  expect(await buttonCard.locator('.catalog-card__summary').innerText(), 'Button 摘要仍是中文').not.toMatch(chinese);
  await expect(page.locator('.catalog-group__head h2').first()).toHaveText('Actions');
  const accordionCard = page.locator('a.catalog-card[href="#/components/accordion"]');
  await expect(accordionCard.locator('.catalog-card__status')).toHaveText('Preview');

  await page.goto('/#/components/accordion');
  const accordion = page.locator('[data-component="accordion"]');
  await expect(accordion.locator('.component-doc__status')).toHaveText('Preview');
  await expect(accordion.locator('.component-doc__status-note')).toContainText('component-page examples');

  await page.goto('/#/components/button');
  const root = page.locator('[data-component="button"]');
  await expect(root).toBeVisible();
  expect(await root.locator('.component-doc__summary').innerText(), '组件页摘要仍是中文').not.toMatch(chinese);
  expect(await root.locator('.doc-example').first().locator('.doc-example__head').innerText(), '示例标题 / 说明仍是中文').not.toMatch(chinese);
  const copyButton = root.locator('.doc-copy').first();
  await expect(copyButton).toHaveAttribute('aria-label', /Copy/);
  await copyButton.click();
  await expect(copyButton).toHaveAttribute('aria-label', 'Copied');
  await expect(copyButton).toHaveAttribute('data-copied', 'true');

  const apiDescriptions = await root.locator('.doc-api tbody td:last-child').allInnerTexts();
  expect(apiDescriptions.every(text => !chinese.test(text)), '英文 API 说明仍是中文').toBe(true);
  await expect(root.locator('.doc-behavior tbody th[scope="row"]').first()).toHaveText('Keyboard');
  const behaviorRows = await root.locator('.doc-behavior tbody tr').allInnerTexts();
  expect(behaviorRows.some(text => chinese.test(text)), '英文行为声明仍是中文').toBe(false);

  await page.goto('/#/icons');
  await expect(page.locator('.icon-card').first()).toBeVisible();
  await expect(page.locator('.icons-usage .doc-copy')).toHaveAttribute('aria-label', 'Copy icon usage example');
  await expect(page.locator('.icons-usage .doc-code code .tok-k').first()).toBeVisible();

  await page.goto('/#/search');
  await expect(page.locator('.search-count')).toHaveText('131 entries');
  await page.getByLabel('Search the site').fill('button');
  await expect(page.locator('.search-result')).toHaveCount(5);
  const descriptions = await page.locator('.search-result-desc').allInnerTexts();
  expect(descriptions.every(text => !chinese.test(text)), '英文搜索结果说明仍是中文').toBe(true);

  await page.goto('/#/changelog');
  await expect(page.locator('.changelog-version')).toContainText('Workspace latest / next');
  expect(await page.locator('.changelog-version').innerText(), '英文变更记录版本卡仍是中文').not.toMatch(chinese);
  await expect(page.locator('.changelog-version a[href="https://github.com/RadishIntelligence/RadishUI/releases/tag/v26.12.1-release"]')).toBeVisible();

  await page.goto('/#/overview');
  await expect(page.locator('.overview-badge')).toContainText('Workspace latest / next');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/overview');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), '英文概览页在 390 下横向溢出').toBe(false);
  await page.goto('/#/changelog');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), '英文变更记录在 390 下横向溢出').toBe(false);
  await page.goto('/#/platforms');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), '英文平台页在 390 下横向溢出').toBe(false);
  await page.goto('/#/catalog');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), '英文目录在 390 下横向溢出').toBe(false);
  await page.goto('/#/components/button');
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1), '英文组件页在 390 下横向溢出').toBe(false);
});

test('示例一体化舞台使用共享 Select 切换嵌套明暗与密度', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const root = await openComponent(page, 'tabs');
  const first = example(root, 'basic');
  const frame = first.locator('.doc-example__frame');
  await expect(frame).toBeVisible();
  await expect(frame.locator('.doc-preview-toolbar select')).toHaveCount(0);
  const preview = frame.locator('.doc-preview');
  const themeTrigger = frame.getByRole('combobox', { name: /预览主题：/ });
  const densityTrigger = frame.getByRole('combobox', { name: /预览密度：/ });

  const darkColors = await preview.locator('.rd-tabs-list').evaluate(list => {
    const activeSurface = list.hasAttribute('data-sliding')
      ? list.querySelector('.rd-segmented-thumb')
      : list.querySelector('.rd-tab[data-state="active"]');
    return {
      track: getComputedStyle(list).backgroundColor,
      active: getComputedStyle(activeSurface).backgroundColor,
    };
  });
  expect(darkColors.track).not.toBe(darkColors.active);

  await themeTrigger.click();
  await page.getByRole('option', { name: '明', exact: true }).click();
  await expect(preview).toHaveAttribute('data-rd-theme', 'light');
  await expect(preview.locator('.rd-tabs-list[data-sliding] > .rd-segmented-thumb')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  const nestedLightColors = await preview.locator('.rd-tabs-list').evaluate(list => {
    const activeSurface = list.hasAttribute('data-sliding')
      ? list.querySelector('.rd-segmented-thumb')
      : list.querySelector('.rd-tab[data-state="active"]');
    return {
      track: getComputedStyle(list).backgroundColor,
      active: getComputedStyle(activeSurface).backgroundColor,
    };
  });
  expect(nestedLightColors.track).not.toBe(nestedLightColors.active);

  await densityTrigger.click();
  await page.getByRole('option', { name: '紧凑', exact: true }).click();
  await expect(preview).toHaveAttribute('data-rd-density', 'compact');
});

test('目录分组筛选、多角色代码高亮与色块点击复制', async ({ page }) => {
  await page.goto('/#/catalog');
  const filterGroup = page.getByRole('radiogroup', { name: '按分组筛选组件' });
  await expect(filterGroup).toBeVisible();
  await filterGroup.getByRole('radio', { name: '操作', exact: true }).click();
  await expect(page.locator('.catalog-count')).toHaveText('2 个组件');
  await expect(page.locator('.catalog-card')).toHaveCount(2);
  await page.getByRole('button', { name: '清除', exact: true }).click();
  await expect(page.locator('.catalog-count')).toHaveText('70 个组件');

  const buttonRoot = await openComponent(page, 'button');
  await expect(buttonRoot.locator('.doc-code code .tok-t').first()).toBeVisible();
  await expect(buttonRoot.locator('.doc-code code .tok-a').first()).toBeVisible();

  await page.goto('/#/foundations');
  const brandSwatch = page.getByRole('button', { name: '复制 --rd-brand-primary' }).first();
  await brandSwatch.click();
  await expect(brandSwatch).toContainText('已复制');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('--rd-brand-primary');

  await page.goto('/#/overview');
  const overviewSwatch = page.getByRole('button', { name: '复制 --rd-action-primary' });
  await overviewSwatch.click();
  await expect(overviewSwatch).toContainText('已复制');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('--rd-action-primary');
});

test('Button asChild 链接语义与 ToggleGroup 纯图标分段可访问名称', async ({ page }) => {
  await page.goto('/#/overview');
  const demoLink = page.locator('.overview-actions a.rd-button--primary');
  await expect(demoLink).toHaveAttribute('href', '#/resources');
  await expect(demoLink).not.toHaveAttribute('type', /.+/);
  await expect(demoLink).toHaveCSS('text-decoration-line', 'none');

  const buttonRoot = await openComponent(page, 'button');
  const asChildEx = example(buttonRoot, 'as-child');
  const linkBtn = asChildEx.getByRole('link', { name: '进入资源库' });
  await expect(linkBtn).toHaveClass(/rd-button--primary/);
  const disabledLink = asChildEx.getByRole('link', { name: '暂不可用' });
  await expect(disabledLink).toHaveAttribute('aria-disabled', 'true');
  await expect(disabledLink).not.toHaveAttribute('disabled');
  const hashBefore = await page.evaluate(() => location.hash);
  await disabledLink.click({ force: true });
  await disabledLink.focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => location.hash)).toBe(hashBefore);

  const toggleRoot = await openComponent(page, 'toggle-group');
  const iconsEx = example(toggleRoot, 'icons');
  const docRadio = iconsEx.getByRole('radio', { name: '文档视图' });
  const listRadio = iconsEx.getByRole('radio', { name: '清单视图' });
  await expect(docRadio).toHaveAttribute('title', '文档视图');
  await expect(docRadio).toHaveAttribute('aria-checked', 'true');
  await listRadio.click();
  await expect(listRadio).toHaveAttribute('aria-checked', 'true');
  await expect(iconsEx.locator('.doc-example-note')).toHaveText('当前视图：list');
});

test('实战反哺增强：Button lg、Card interactive、ToggleGroup iconOnly/rounded、Toast 避让刷新与平台主题范例', async ({ page }) => {
  const buttonRoot = await openComponent(page, 'button');
  const sizesEx = example(buttonRoot, 'sizes');
  const lgBtn = sizesEx.getByRole('button', { name: '展示主操作' });
  await expect(lgBtn).toHaveClass(/rd-button--lg/);
  const lgHeight = await lgBtn.evaluate(el => Math.round(el.getBoundingClientRect().height));
  expect(lgHeight).toBe(38);

  const cardRoot = await openComponent(page, 'card');
  const linkEx = example(cardRoot, 'link');
  const interactiveCard = linkEx.getByRole('link', { name: '打开组件目录 →' });
  await expect(interactiveCard).toHaveClass(/rd-card--interactive/);

  const toggleRoot = await openComponent(page, 'toggle-group');
  const iconsEx = example(toggleRoot, 'icons');
  const iconGroup = iconsEx.getByRole('radiogroup', { name: '内容视图' });
  await expect(iconGroup).toHaveAttribute('data-icon-only', 'true');
  const iconWidth = await iconsEx.getByRole('radio', { name: '文档视图' }).evaluate(el => Math.round(el.getBoundingClientRect().width));
  expect(iconWidth).toBe(28);

  const roundedEx = example(toggleRoot, 'rounded');
  const roundedGroup = roundedEx.getByRole('radiogroup', { name: '项目分类' });
  await expect(roundedGroup).toHaveAttribute('data-shape', 'rounded');
  await expect(roundedGroup).toHaveCSS('border-top-left-radius', '10px');

  const toastRoot = await openComponent(page, 'toast');
  const refreshEx = example(toastRoot, 'refresh');
  const triggerBtn = refreshEx.getByRole('button', { name: /复制链接/ });
  await triggerBtn.click();
  const toastEl = page.locator('.rd-toast');
  await expect(toastEl).toContainText('第 1 次');
  const toastTop = await refreshEx.locator('.rd-toast-viewport').evaluate(el => Math.round(el.getBoundingClientRect().top));
  expect(toastTop).toBeGreaterThanOrEqual(60);
  await triggerBtn.click();
  await expect(toastEl).toContainText('第 2 次');

  await page.goto('/#/platforms');
  await expect(page.locator('.platform-detail-card').first()).toContainText('radix-ui · tokens');
  const themeCard = page.locator('.platform-theme-card');
  await expect(themeCard).toContainText('主题初始化与 theme-color 同步');
  await expect(themeCard.locator('.doc-code code .tok-k').first()).toBeVisible();
  await themeCard.getByRole('button', { name: '复制主题初始化范例' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('meta[name="theme-color"]');

  await page.goto('/#/foundations');
  await expect(page.locator('.foundation-scale-strip')).toContainText('--rd-font-size-2xl');
});

test('M1 视觉基线：Button 七变体、透明 Ghost、StatusBadge accent 及 Foundations 主题色/圆角实时预设', async ({ page }) => {
  const buttonRoot = await openComponent(page, 'button');
  const variantsEx = example(buttonRoot, 'variants');
  for (const [cls, label] of [
    ['rd-button--primary', '发布资源'],
    ['rd-button--soft', '保存草稿'],
    ['rd-button--secondary', '预览'],
    ['rd-button--outline', '导出'],
    ['rd-button--ghost', '取消'],
    ['rd-button--danger', '删除'],
    ['rd-button--danger-soft', '撤销'],
  ]) {
    await expect(variantsEx.locator(`button.${cls}`, { hasText: label })).toBeVisible();
  }
  await expect(variantsEx.locator('button.rd-button--primary')).toHaveCSS('border-top-left-radius', '8px');
  await expect(variantsEx.locator('button.rd-button--ghost')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

  const badgeRoot = await openComponent(page, 'status-badge');
  const tonesEx = example(badgeRoot, 'tones');
  await expect(tonesEx.locator('.rd-badge--accent')).toHaveText('青玉主轴');
  await expect(tonesEx.locator('.rd-badge--info')).toHaveText('审核中');

  await page.goto('/#/foundations');
  const accentGroup = page.getByRole('radiogroup', { name: '切换全站主题色预设' });
  const radiusGroup = page.getByRole('radiogroup', { name: '切换全局圆角档位' });
  const primaryBtn = page.locator('.foundation-state-card button.rd-button--primary').first();
  const lightActionSwatch = page.locator('.foundation-theme-card[data-rd-theme="light"] button[aria-label="复制 --rd-action-primary"] .foundation-swatch-color');
  const darkActionSwatch = page.locator('.foundation-theme-card[data-rd-theme="dark"] button[aria-label="复制 --rd-action-primary"] .foundation-swatch-color');

  const jadeLight = await lightActionSwatch.evaluate(el => getComputedStyle(el).backgroundColor);
  const jadeDark = await darkActionSwatch.evaluate(el => getComputedStyle(el).backgroundColor);

  await accentGroup.getByRole('radio', { name: '钴蓝', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-accent', 'cobalt');
  const cobaltLight = await lightActionSwatch.evaluate(el => getComputedStyle(el).backgroundColor);
  const cobaltDark = await darkActionSwatch.evaluate(el => getComputedStyle(el).backgroundColor);
  expect(cobaltLight).not.toBe(jadeLight);
  expect(cobaltDark).not.toBe(jadeDark);

  await accentGroup.getByRole('radio', { name: '青玉', exact: true }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-rd-accent', /.+/);

  await radiusGroup.getByRole('radio', { name: '0', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-radius', 'none');
  await expect(primaryBtn).toHaveCSS('border-top-left-radius', '0px');

  await radiusGroup.getByRole('radio', { name: 'pill', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-radius', 'full');
  await expect(primaryBtn).toHaveCSS('border-top-left-radius', '999px');

  await radiusGroup.getByRole('radio', { name: 'md', exact: true }).click();
  await expect(primaryBtn).toHaveCSS('border-top-left-radius', '8px');
});

test('M2 动效引擎：分段滑块位移/折行降级、浮层对称退出回焦、Checkbox 勾绘与减少动态静音', async ({ page }) => {
  // 1. Tabs single-row sliding indicator tracks active tab precisely
  const tabsRoot = await openComponent(page, 'tabs');
  const tabsList = example(tabsRoot, 'basic').locator('.rd-tabs-list');
  await expect(tabsList).toHaveAttribute('data-sliding', 'animated');
  const firstTab = tabsList.getByRole('tab').nth(0);
  const secondTab = tabsList.getByRole('tab').nth(1);
  const thumb = tabsList.locator('.rd-segmented-thumb');
  const alignDelta = async (tab) => {
    const [tRect, bRect] = await Promise.all([
      thumb.evaluate(el => el.getBoundingClientRect().toJSON()),
      tab.evaluate(el => el.getBoundingClientRect().toJSON()),
    ]);
    return Math.abs(tRect.left - bRect.left) + Math.abs(tRect.width - bRect.width);
  };
  expect(await alignDelta(firstTab)).toBeLessThanOrEqual(2);
  await secondTab.click();
  await page.waitForTimeout(300);
  expect(await alignDelta(secondTab)).toBeLessThanOrEqual(2);

  // 2. ToggleGroup single slides; multiple stays per-item without sliding thumb
  const tgRoot = await openComponent(page, 'toggle-group');
  await expect(example(tgRoot, 'single').locator('.rd-toggle-group')).toHaveAttribute('data-sliding', 'animated');
  const multiGroup = example(tgRoot, 'multiple').locator('.rd-toggle-group');
  await expect(multiGroup).not.toHaveAttribute('data-sliding', /.+/);
  await expect(multiGroup.locator('.rd-segmented-thumb')).toHaveCount(0);

  // 3. Checkbox SVG stroke-draw path animates dashoffset 24 -> 0
  const chkRoot = await openComponent(page, 'checkbox');
  const chkEx = example(chkRoot, 'basic');
  const chkInput = chkEx.getByRole('checkbox', { name: '接收发布通知' });
  const chkPath = chkEx.locator('.rd-checkbox-box path').first();
  await expect(chkPath).toHaveCSS('stroke-dashoffset', '24px');
  await chkInput.check();
  await expect(chkPath).toHaveCSS('stroke-dashoffset', '0px');

  // 4. Dialog plays enter animation and exits cleanly with focus restoration
  const dialogRoot = await openComponent(page, 'dialog');
  const dialogTrigger = example(dialogRoot, 'focus').getByRole('button', { name: '重命名资源' });
  await dialogTrigger.click();
  const dialog = page.getByRole('dialog', { name: '重命名资源' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate(el => getComputedStyle(el).animationName)).toBe('rd-dialog-in');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(dialogTrigger).toBeFocused();

  // 5. Wrapped multi-row ToggleGroup on 320px falls back gracefully (no sliding attr)
  await page.setViewportSize({ width: 320, height: 800 });
  const wrappedTgRoot = await openComponent(page, 'toggle-group');
  const roundedFilter = example(wrappedTgRoot, 'rounded').getByRole('radiogroup', { name: '项目分类' });
  await expect(roundedFilter).toBeVisible();
  await expect(roundedFilter).not.toHaveAttribute('data-sliding', /.+/);
  const activeItemBg = await roundedFilter.locator('.rd-toggle-group__item[data-state="on"]').evaluate(el => getComputedStyle(el).backgroundColor);
  expect(activeItemBg).not.toBe('rgba(0, 0, 0, 0)');

  // 6. prefers-reduced-motion silences sliding thumb transition, checkbox stroke transition & dialog animation
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rmTabsRoot = await openComponent(page, 'tabs');
  await expect(example(rmTabsRoot, 'basic').locator('.rd-segmented-thumb')).toHaveCSS('transition-property', 'none');
  const rmDialogRoot = await openComponent(page, 'dialog');
  await example(rmDialogRoot, 'focus').getByRole('button', { name: '重命名资源' }).click();
  const rmDialog = page.getByRole('dialog', { name: '重命名资源' });
  await expect(rmDialog).toBeVisible();
  expect(await rmDialog.evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await page.keyboard.press('Escape');
  await expect(rmDialog).toBeHidden();
});

test('M3-A 组件补全：Theme、Toaster 堆叠队列、Popover、Separator 与 Breadcrumb', async ({ page }) => {
  // 1. Theme: isolated light/dark, dynamic accent/radius & scoped density
  const themeRoot = await openComponent(page, 'theme');
  const presets = example(themeRoot, 'presets');
  const scopedCard = presets.locator('.rd-card.rd-theme');
  await expect(scopedCard).toHaveAttribute('data-rd-accent', 'cobalt');
  await expect(scopedCard).toHaveAttribute('data-rd-radius', 'lg');
  await presets.getByRole('radio', { name: '琥珀' }).click();
  await expect(scopedCard).toHaveAttribute('data-rd-accent', 'amber');
  await presets.getByRole('radio', { name: '0', exact: true }).click();
  await expect(scopedCard.getByRole('button', { name: '主操作' })).toHaveCSS('border-top-left-radius', '0px');
  const densityEx = example(themeRoot, 'density');
  const compactHeight = await densityEx.locator('[data-rd-density="compact"] .rd-button').evaluate(el => el.getBoundingClientRect().height);
  const spaciousHeight = await densityEx.locator('[data-rd-density="spacious"] .rd-button').evaluate(el => el.getBoundingClientRect().height);
  expect(spaciousHeight).toBeGreaterThan(compactHeight);

  // 2. Toaster + imperative toast() stacking, tones, action button & dismiss
  const toastRoot = await openComponent(page, 'toast');
  const queueEx = example(toastRoot, 'queue');
  await queueEx.getByRole('button', { name: '成功通知' }).click();
  await queueEx.getByRole('button', { name: '错误通知' }).click();
  const stacked = page.locator('.rd-toaster-viewport .rd-toast--stacked');
  await expect(stacked).toHaveCount(2);
  await expect(stacked.nth(0)).toHaveAttribute('data-tone', 'success');
  await expect(stacked.nth(1)).toHaveAttribute('data-tone', 'danger');
  const actionEx = example(toastRoot, 'action');
  await actionEx.getByRole('button', { name: '归档资源' }).click();
  const undoBtn = page.locator('.rd-toaster-viewport').getByRole('button', { name: '撤销' });
  await expect(undoBtn).toBeVisible();
  await undoBtn.click();
  await expect(actionEx).toContainText('已撤销归档（1 次）');
  await actionEx.getByRole('button', { name: '清空通知' }).click();
  await expect(stacked).toHaveCount(0);

  // 3. Popover: open, arrow, controlled form & Escape focus return + Foundations adoption
  const popRoot = await openComponent(page, 'popover');
  const popBasicTrigger = example(popRoot, 'basic').getByRole('button', { name: '查看状态' });
  await popBasicTrigger.click();
  const popover = page.locator('.rd-popover');
  await expect(popover).toBeVisible();
  await expect(popover.locator('.rd-popover-arrow')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(popover).toBeHidden();
  await expect(popBasicTrigger).toBeFocused();
  await page.goto('/#/foundations');
  const presetTrigger = page.getByRole('button', { name: '当前预设' });
  await presetTrigger.click();
  await expect(page.locator('.foundation-preset-code')).toContainText('<Theme>');
  await page.keyboard.press('Escape');
  await expect(presetTrigger).toBeFocused();

  // 4. Separator: horizontal, vertical & semantic role + ArticlePage adoption
  const sepRoot = await openComponent(page, 'separator');
  await expect(example(sepRoot, 'vertical').locator('.rd-separator')).toHaveCount(2);
  await expect(example(sepRoot, 'vertical').locator('.rd-separator').first()).toHaveAttribute('data-orientation', 'vertical');
  await expect(example(sepRoot, 'semantic').getByRole('separator', { name: '已启用与待配置分界' })).toBeVisible();
  await page.goto('/#/document');
  await expect(page.locator('.document-aside-surface .rd-separator')).toHaveCount(1);

  // 5. Breadcrumb: nav/ol semantics, aria-current, interactive trail & real page adoption
  const bcRoot = await openComponent(page, 'breadcrumb');
  await expect(bcRoot.locator('.page-header-breadcrumb [aria-current="page"]')).toHaveText('Breadcrumb');
  const bcInteractive = example(bcRoot, 'interactive');
  await bcInteractive.getByRole('button', { name: '资源库' }).click();
  await expect(bcInteractive.locator('[aria-current="page"]')).toHaveText('资源库');
  await bcInteractive.getByRole('button', { name: '恢复完整路径' }).click();
  await expect(bcInteractive.locator('[aria-current="page"]')).toHaveText('2026-12 评审');

  // 6. Reduced motion silences Popover & Toaster animations
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rmPopRoot = await openComponent(page, 'popover');
  await example(rmPopRoot, 'basic').getByRole('button', { name: '查看状态' }).click();
  expect(await page.locator('.rd-popover').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  await page.keyboard.press('Escape');
});

test('M3-B 组件补全：Combobox、Slider、Progress 与 Command / ⌘K 面板', async ({ page }) => {
  // 1. Combobox: search filter, keyboard select & focus return
  const comboRoot = await openComponent(page, 'combobox');
  const comboBasic = example(comboRoot, 'basic');
  const comboTrigger = comboBasic.locator('.rd-combobox__trigger');
  await comboTrigger.click();
  const comboSearch = page.locator('.rd-combobox__content .rd-command__input');
  await expect(comboSearch).toBeFocused();
  await comboSearch.fill('hangzhou');
  await page.keyboard.press('Enter');
  await expect(comboBasic).toContainText('当前值：cn-hangzhou');
  await expect(comboTrigger).toBeFocused();

  // 2. Slider: single step via ArrowRight + range slider two thumbs + Foundations real adoption
  const sliderRoot = await openComponent(page, 'slider');
  const sliderBasic = example(sliderRoot, 'basic');
  const thumb = sliderBasic.getByRole('slider');
  await expect(thumb).toHaveAttribute('aria-valuenow', '65');
  await thumb.focus();
  await page.keyboard.press('ArrowRight');
  await expect(thumb).toHaveAttribute('aria-valuenow', '70');
  await expect(example(sliderRoot, 'range').getByRole('slider')).toHaveCount(2);

  await page.goto('/#/foundations');
  const bodySlider = page.getByRole('slider', { name: '调节正文预览字号' });
  await bodySlider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.foundation-type-px')).toHaveText('17 px');

  // 3. Progress: determinate updates, indeterminate omits aria-valuenow + ArticlePage adoption
  const progRoot = await openComponent(page, 'progress');
  const progBasic = example(progRoot, 'basic');
  const bar = progBasic.getByRole('progressbar', { name: '同步进度' });
  await expect(bar).toHaveAttribute('aria-valuenow', '64');
  await progBasic.getByRole('button', { name: '+15%' }).click();
  await expect(bar).toHaveAttribute('aria-valuenow', '79');
  const indetBar = example(progRoot, 'indeterminate').getByRole('progressbar', { name: '正在校验资源索引' });
  await expect(indetBar).not.toHaveAttribute('aria-valuenow', /.+/);
  await page.goto('/#/document');
  await expect(page.getByRole('progressbar', { name: '文档阅读进度' })).toBeVisible();

  // 4. Command inline + Global CommandDialog via Control+K
  const cmdRoot = await openComponent(page, 'command');
  const cmdInline = example(cmdRoot, 'inline');
  const inlineInput = cmdInline.locator('.rd-command__input');
  await inlineInput.fill('复制');
  await page.keyboard.press('Enter');
  await expect(cmdInline).toContainText('最近执行：复制当前链接');

  // Global Cmd+K / Ctrl+K command palette opens, searches, and navigates to Popover
  await page.keyboard.press('Control+k');
  const palette = page.locator('.rd-command-dialog');
  await expect(palette).toBeVisible();
  const paletteInput = palette.locator('.rd-command__input');
  await expect(paletteInput).toBeFocused();
  await paletteInput.fill('Popover');
  await page.keyboard.press('Enter');
  await expect(palette).toBeHidden();
  await expect(page).toHaveURL(/#\/components\/popover$/);

  // 5. Reduced motion silences indeterminate Progress animation
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const rmProgRoot = await openComponent(page, 'progress');
  const rmIndet = example(rmProgRoot, 'indeterminate').locator('.rd-progress__indicator');
  expect(await rmIndet.evaluate(el => getComputedStyle(el).animationName)).toBe('none');
});

test('M3-C 既有组件增强：Input 前后缀清除、Select 分组图标、Table 排序多选与 Card 复合插槽', async ({ page }) => {
  // 1. Input prefix/suffix/clearable + CatalogPage search clearable adoption
  const inputRoot = await openComponent(page, 'input');
  const affixes = example(inputRoot, 'affixes');
  const keywordInput = affixes.getByLabel('站内关键词');
  await expect(keywordInput).toHaveValue('RadishUI');
  await affixes.getByRole('button', { name: '清除关键词' }).click();
  await expect(keywordInput).toHaveValue('');
  await expect(keywordInput).toBeFocused();

  await page.goto('/#/catalog');
  const catalogInput = page.getByLabel('搜索组件');
  await catalogInput.fill('Slider');
  await expect(page.locator('.catalog-count')).toHaveText('1 个组件');
  await page.getByRole('button', { name: '清空输入' }).click();
  await expect(catalogInput).toHaveValue('');
  await expect(catalogInput).toBeFocused();
  await expect(page.locator('.catalog-count')).toHaveText('70 个组件');

  // 2. Select groups & leading icons
  const selectRoot = await openComponent(page, 'select');
  const groupEx = example(selectRoot, 'groups-icons');
  const selectTrigger = groupEx.locator('.doc-preview [role="combobox"]');
  await expect(selectTrigger.locator('.rd-select-option__icon svg')).toHaveCount(1);
  await selectTrigger.click();
  await expect(page.locator('.rd-select-group-label')).toHaveCount(2);
  await page.getByRole('option', { name: '页面范例' }).click();
  await expect(selectTrigger).toContainText('页面范例');

  // 3. Table sort button, indeterminate select-all checkbox & component-level density
  const tableRoot = await openComponent(page, 'table');
  const sortEx = example(tableRoot, 'sort-select');
  const selectAll = sortEx.getByRole('checkbox', { name: '全选行' });
  await expect(selectAll).toHaveAttribute('aria-checked', 'mixed');
  await selectAll.check();
  await expect(sortEx).toContainText('已选 3 / 3 项');
  const sortBtn = sortEx.getByRole('button', { name: '条目数' });
  await sortBtn.click();
  await expect(sortBtn).toHaveAttribute('data-direction', 'asc');
  await expect(sortEx.locator('tbody tr').first()).toContainText('跨端复验记录');
  await sortBtn.click();
  await expect(sortBtn).toHaveAttribute('data-direction', 'desc');
  await expect(sortEx.locator('tbody tr').first()).toContainText('交互回归套件');
  await expect(sortEx.locator('.rd-table')).toHaveAttribute('data-density', 'compact');

  // 4. Card compound slots (CardHeader / CardBody / CardFooter)
  const cardRoot = await openComponent(page, 'card');
  const slotsEx = example(cardRoot, 'slots');
  await expect(slotsEx.locator('.rd-card__header')).toBeVisible();
  await expect(slotsEx.locator('.rd-card__body')).toBeVisible();
  await expect(slotsEx.locator('.rd-card__footer')).toBeVisible();
});

test('F-05 Phase 1：ConfigProvider、Badge、AvatarGroup、Spin、Popconfirm、ContextMenu、HoverCard 与 ScrollArea', async ({ page }) => {
  // 1. ConfigProvider switches Pagination locale dynamically
  const cfgRoot = await openComponent(page, 'config-provider');
  const localeEx = example(cfgRoot, 'locale');
  await expect(localeEx).toContainText('48 items');
  await localeEx.getByRole('radio', { name: '中文 (zhCN)' }).click();
  await expect(localeEx).toContainText('共 48 项');

  // 2. AvatarGroup stacks & renders +2 overflow pill
  const avatarRoot = await openComponent(page, 'avatar');
  const groupEx = example(avatarRoot, 'group');
  await expect(groupEx.locator('.rd-avatar--overflow').first()).toHaveText('+2');

  // 3. Badge renders 99+ cap & status dots
  const badgeRoot = await openComponent(page, 'badge');
  await expect(example(badgeRoot, 'basic').locator('.rd-badge-sup').nth(1)).toHaveText('99+');
  await expect(example(badgeRoot, 'status').locator('.rd-badge-status')).toHaveCount(4);

  // 4. Spin container overlay marks aria-busy and toggles cleanly
  const spinRoot = await openComponent(page, 'spin');
  const spinEx = example(spinRoot, 'container');
  const spinWrap = spinEx.locator('.rd-spin--container');
  await expect(spinWrap).toHaveAttribute('aria-busy', 'true');
  await spinEx.getByRole('button', { name: '停止加载' }).click();
  await expect(spinWrap).not.toHaveAttribute('aria-busy', 'true');

  // 5. Popconfirm inline confirm & async promise
  const pcRoot = await openComponent(page, 'popconfirm');
  const pcBasic = example(pcRoot, 'basic');
  const pcTrigger = pcBasic.getByRole('button', { name: '移除草稿' });
  await pcTrigger.click();
  await expect(page.locator('.rd-popconfirm')).toBeVisible();
  await page.locator('.rd-popconfirm').getByRole('button', { name: '移除' }).click();
  await expect(page.locator('.rd-popconfirm')).toBeHidden();
  await expect(pcBasic).toContainText('状态：已移除');
  await expect(pcTrigger).toBeFocused();

  // 6. ContextMenu opens on right click and selects item
  const cmRoot = await openComponent(page, 'context-menu');
  const cmBasic = example(cmRoot, 'basic');
  await cmBasic.locator('.rd-context-trigger').click({ button: 'right' });
  const cmOverlay = page.locator('.rd-context-menu');
  await expect(cmOverlay).toBeVisible();
  await cmOverlay.getByRole('menuitem', { name: '复制链接' }).click();
  await expect(cmOverlay).toBeHidden();
  await expect(cmBasic).toContainText('已复制链接');

  // 7. HoverCard opens on hover and shows rich preview
  const hcRoot = await openComponent(page, 'hover-card');
  await example(hcRoot, 'basic').locator('a.text-link').hover();
  await expect(page.locator('.rd-hover-card')).toBeVisible();
  await expect(page.locator('.rd-hover-card')).toContainText('RadishUI React');

  // 8. ScrollArea mounts viewport and scrollbar
  const saRoot = await openComponent(page, 'scroll-area');
  await expect(example(saRoot, 'horizontal').locator('.rd-scroll-area__bar')).toHaveCount(1);
});

test('F-05 Phase 2-A：Input.Password、showCount、CheckboxGroup、Form 布局与 FormList', async ({ page }) => {
  // 1. Input.Password visibility toggle & controlled PasswordInput
  const inputRoot = await openComponent(page, 'input');
  const pwEx = example(inputRoot, 'password');
  const secretInput = pwEx.getByLabel('访问密钥');
  await expect(secretInput).toHaveAttribute('type', 'password');
  const toggleBtn = pwEx.getByRole('button', { name: '显示密码' }).first();
  await toggleBtn.click();
  await expect(secretInput).toHaveAttribute('type', 'text');
  await expect(pwEx.getByRole('button', { name: '隐藏密码' }).first()).toHaveAttribute('aria-pressed', 'true');
  await pwEx.getByRole('button', { name: '显示密码' }).click();
  await expect(pwEx).toContainText('明文可见');

  // 2. Input & Textarea showCount
  const countEx = example(inputRoot, 'show-count');
  const titleInput = countEx.getByLabel('文档标题');
  await expect(countEx.locator('.rd-input-group__count').first()).toHaveText('13 / 24');
  await titleInput.fill('测试');
  await expect(countEx.locator('.rd-input-group__count').first()).toHaveText('2 / 24');
  await expect(countEx.locator('.rd-input-group__count').nth(1)).toHaveText('剩 8 字');

  const taRoot = await openComponent(page, 'textarea');
  const taCountEx = example(taRoot, 'show-count');
  await taCountEx.getByLabel('变更摘要').fill('新摘要');
  await expect(taCountEx.locator('.rd-textarea__count')).toHaveText('3 / 120');

  // 3. Checkbox indeterminate & CheckboxGroup (select-all + validation)
  const cbRoot = await openComponent(page, 'checkbox');
  const indetBox = example(cbRoot, 'indeterminate').getByRole('checkbox', { name: '同步全部子项' });
  await expect(indetBox).toHaveAttribute('aria-checked', 'mixed');

  const cgRoot = await openComponent(page, 'checkbox-group');
  const selectAllEx = example(cgRoot, 'select-all');
  const masterCb = selectAllEx.getByRole('checkbox', { name: /全选权限/ });
  await expect(masterCb).toHaveAttribute('aria-checked', 'mixed');
  await masterCb.click();
  await expect(masterCb).toBeChecked();
  await expect(selectAllEx).toContainText('3 / 3');

  const cgValEx = example(cgRoot, 'validation');
  await cgValEx.getByRole('button', { name: '校验提交' }).click();
  await expect(cgValEx.getByRole('alert')).toHaveText('请至少选择一项发布范围。');
  await cgValEx.getByRole('checkbox', { name: 'Web 展示站' }).check();
  await cgValEx.getByRole('button', { name: '校验提交' }).click();
  await expect(cgValEx).toContainText('已提交：web');

  // 4. Form horizontal / inline layout & FormList add / reorder / remove with focus return
  const formRoot = await openComponent(page, 'form');
  const layoutEx = example(formRoot, 'layout');
  await expect(layoutEx.locator('form.rd-form')).toHaveAttribute('data-layout', 'horizontal');
  await layoutEx.getByRole('radio', { name: '行内' }).click();
  await expect(layoutEx.locator('form.rd-form')).toHaveAttribute('data-layout', 'inline');

  const listEx = example(formRoot, 'form-list');
  await expect(listEx.locator('.rd-form-list__item')).toHaveCount(2);
  await listEx.getByRole('button', { name: '添加协作者' }).click();
  await expect(listEx.locator('.rd-form-list__item')).toHaveCount(3);
  await listEx.getByRole('button', { name: '下移第 1 项' }).click();
  await expect(listEx.getByLabel('第 1 项姓名')).toHaveValue('周宁');
  await expect(listEx.getByLabel('第 2 项姓名')).toHaveValue('林晨');
  await listEx.getByRole('button', { name: '移除第 3 项' }).click();
  await expect(listEx.locator('.rd-form-list__item')).toHaveCount(2);
  await expect(listEx.getByRole('button', { name: '移除第 2 项' })).toBeFocused();
});

test('F-05 Phase 2-B：MultiSelect、Cascader、Rate 与 ColorPicker', async ({ page }) => {
  // 1. MultiSelect search, toggle, chip remove, and +N overflow
  const msRoot = await openComponent(page, 'multi-select');
  const msBasic = example(msRoot, 'basic');
  const msTrigger = msBasic.locator('.rd-multiselect__trigger');
  await expect(msBasic.locator('.rd-multiselect__chip')).toHaveCount(2);
  await msTrigger.click();
  const msSearch = page.locator('.rd-multiselect__content .rd-command__input');
  await msSearch.fill('数据');
  await page.locator('.rd-multiselect__content [role="option"]', { hasText: '数据表格' }).click();
  await page.keyboard.press('Escape');
  await expect(msBasic).toContainText('tokens, form, table');
  await msBasic.getByRole('button', { name: '移除 表单控件' }).click();
  await expect(msBasic).toContainText('tokens, table');

  const msOverflow = example(msRoot, 'overflow');
  await expect(msOverflow.locator('.rd-multiselect__overflow')).toHaveText('+2');

  // 2. Cascader 3-level click path & keyboard cross-column selection
  const casRoot = await openComponent(page, 'cascader');
  const casBasic = example(casRoot, 'basic');
  const casTrigger = casBasic.locator('.rd-cascader__trigger');
  await expect(casTrigger).toContainText('华东大区 / 上海 / 浦东节点');
  await casTrigger.click();
  await page.locator('.rd-cascader__option', { hasText: '华北大区' }).click();
  await page.locator('.rd-cascader__option', { hasText: '北京' }).click();
  await page.locator('.rd-cascader__option', { hasText: '朝阳节点' }).click();
  await expect(casTrigger).toContainText('华北大区 / 北京 / 朝阳节点');
  await casBasic.getByRole('button', { name: '清除' }).click();
  await expect(casBasic).toContainText('未选择');

  // 3. Rate keyboard stepping, half-star, and read-only
  const rateRoot = await openComponent(page, 'rate');
  const rateBasic = example(rateRoot, 'basic');
  const rateSlider = rateBasic.getByRole('slider');
  await expect(rateSlider).toHaveAttribute('aria-valuenow', '4');
  await rateSlider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(rateSlider).toHaveAttribute('aria-valuenow', '5');
  await expect(rateBasic).toContainText('当前评分：5 / 5');

  const rateHalf = example(rateRoot, 'half');
  const halfSlider = rateHalf.getByRole('slider');
  await halfSlider.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(halfSlider).toHaveAttribute('aria-valuenow', '3');

  // 4. ColorPicker preset selection & HEX input normalization
  const cpRoot = await openComponent(page, 'color-picker');
  const cpBasic = example(cpRoot, 'basic');
  const cpTrigger = cpBasic.locator('.rd-color-picker__trigger');
  await expect(cpTrigger).toContainText('#16A34A');
  await cpTrigger.click();
  const cpPanel = page.locator('.rd-color-picker__panel');
  await expect(cpPanel).toBeVisible();
  await cpPanel.getByRole('button', { name: '#2563EB' }).click();
  await expect(cpTrigger).toContainText('#2563EB');
  const hexInput = cpPanel.getByLabel('HEX 色值');
  await hexInput.fill('#f0c');
  await hexInput.blur();
  await expect(cpTrigger).toContainText('#FF00CC');
  await page.keyboard.press('Escape');
  await expect(cpPanel).toBeHidden();
});

test('F-05 Phase 3：Calendar、DatePicker、DateRangePicker 与 TimePicker', async ({ page }) => {
  // 1. Calendar day / month / year switching & grid keyboard navigation
  const calRoot = await openComponent(page, 'calendar');
  const calBasic = example(calRoot, 'basic');
  const activeCell = calBasic.locator('[data-date="2026-12-23"]');
  await activeCell.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(calBasic).toContainText('已选日期：2026-12-24');
  await calBasic.getByRole('button', { name: '选择月份' }).click();
  await calBasic.locator('.rd-calendar__panel-cell').first().click();
  await expect(calBasic.locator('[data-date="2026-01-15"]')).toBeVisible();

  // 2. DatePicker select date & one-click clear
  const dpRoot = await openComponent(page, 'date-picker');
  const dpBasic = example(dpRoot, 'basic');
  const dpTrigger = dpBasic.locator('.rd-picker__trigger');
  await expect(dpTrigger).toContainText('2026-12-23');
  await dpTrigger.click();
  await page.locator('.rd-picker__popover [data-date="2026-12-25"]').click();
  await expect(dpTrigger).toContainText('2026-12-25');
  await dpBasic.getByRole('button', { name: '清除' }).click();
  await expect(dpBasic).toContainText('未选择');

  // 3. DateRangePicker preset & two-click range ordering
  const drpRoot = await openComponent(page, 'date-range-picker');
  const drpPresets = example(drpRoot, 'presets');
  await drpPresets.locator('.rd-picker__trigger').click();
  await page.locator('.rd-range-picker__preset', { hasText: '整个 12 月' }).click();
  await expect(drpPresets.locator('.rd-picker__trigger')).toContainText('2026-12-01');
  await expect(drpPresets.locator('.rd-picker__trigger')).toContainText('2026-12-31');
  await expect(page.locator('.rd-range-picker__popover')).toBeHidden();

  const drpBasic = example(drpRoot, 'basic');
  await drpBasic.locator('.rd-picker__trigger').click();
  await page.locator('.rd-range-picker__popover[data-state="open"] [data-date="2026-12-20"]').first().click();
  await page.locator('.rd-range-picker__popover[data-state="open"] [data-date="2026-12-12"]').first().click();
  await expect(drpBasic).toContainText('2026-12-12 至 2026-12-20');

  // 4. TimePicker column selection, seconds, & clear
  const tpRoot = await openComponent(page, 'time-picker');
  const tpBasic = example(tpRoot, 'basic');
  const tpTrigger = tpBasic.locator('.rd-picker__trigger');
  await expect(tpTrigger).toContainText('09:30');
  await tpTrigger.click();
  const tpPanel = page.locator('.rd-time-picker__popover');
  await tpPanel.getByRole('listbox', { name: '时' }).getByRole('option', { name: '14' }).click();
  await tpPanel.getByRole('listbox', { name: '分' }).getByRole('option', { name: '45' }).click();
  await tpPanel.getByRole('button', { name: '确定' }).click();
  await expect(tpTrigger).toContainText('14:45');
  await tpBasic.getByRole('button', { name: '清除' }).click();
  await expect(tpBasic).toContainText('未选择');
});

test('F-05 Phase 4：Tree、TreeSelect、DataTable 与 Transfer', async ({ page }) => {
  // 1. Tree cascade indeterminate & search highlight
  const treeRoot = await openComponent(page, 'tree');
  const treeCheck = example(treeRoot, 'checkable');
  await expect(treeCheck.locator('[data-tree-key="react"]')).toHaveAttribute('aria-checked', 'mixed');
  await treeCheck.locator('[data-tree-key="react"] input[type="checkbox"]').check();
  await expect(treeCheck.locator('[data-tree-key="react"]')).toHaveAttribute('aria-checked', 'true');
  await expect(treeCheck.locator('[data-tree-key="transfer"]')).toHaveAttribute('aria-checked', 'true');

  const treeSearch = example(treeRoot, 'searchable');
  await treeSearch.getByPlaceholder('搜索节点…').fill('DataTable');
  await expect(treeSearch.locator('.rd-tree__mark')).toHaveText('DataTable');

  // 2. TreeSelect single pick & multiple +N overflow
  const tsRoot = await openComponent(page, 'tree-select');
  const tsBasic = example(tsRoot, 'basic');
  await tsBasic.locator('.rd-multiselect__trigger').click();
  await page.locator('.rd-tree-select__popover [data-tree-key="roadmap"]').click();
  await expect(tsBasic).toContainText('当前值：roadmap');
  await expect(example(tsRoot, 'multiple').locator('.rd-multiselect__overflow')).toHaveText('+1');

  // 3. DataTable sorting, header filtering, selection, and expandable tree rows
  const dtRoot = await openComponent(page, 'data-table');
  const dtEngine = example(dtRoot, 'engine');
  await dtEngine.getByRole('button', { name: '组件数' }).click();
  await expect(dtEngine.locator('tbody tr').first()).toContainText('Calendar / Picker');
  await dtEngine.getByRole('button', { name: '筛选此列：层级' }).click();
  const filterPop = page.locator('.rd-datatable__filter-popover');
  await filterPop.getByRole('checkbox', { name: '核心' }).check();
  await filterPop.getByRole('button', { name: '确定' }).click();
  await expect(dtEngine.locator('tbody tr')).toHaveCount(2);

  const dtExpand = example(dtRoot, 'expand-tree');
  await expect(dtExpand).toContainText('说明：涵盖基础输入与复合选择器。');

  // 4. Transfer move right & search filter
  const trRoot = await openComponent(page, 'transfer');
  const trBasic = example(trRoot, 'basic');
  await trBasic.getByRole('checkbox', { name: /日期与时间/ }).check();
  await trBasic.getByRole('button', { name: '移入右侧' }).click();
  await expect(trBasic).toContainText('tokens, forms, dates');
});

test('F-05 Phase 5：Steps、NavMenu、Timeline、Statistic、Result、Image、Typography 与 Progress/Tabs/Drawer 深化', async ({ page }) => {
  // 1. Steps click navigation
  const stepsRoot = await openComponent(page, 'steps');
  const stepsBasic = example(stepsRoot, 'basic');
  await stepsBasic.getByRole('button', { name: /回归验收/ }).click();
  await expect(stepsBasic.locator('li[aria-current="step"]')).toContainText('回归验收');

  // 2. NavMenu collapsed popover submenu selection
  const navRoot = await openComponent(page, 'nav-menu');
  const navCollapsed = example(navRoot, 'collapsed');
  await navCollapsed.locator('.rd-nav-menu[data-collapsed]').getByRole('button', { name: '组件体系' }).click();
  const navPop = page.locator('.rd-nav-menu__popover');
  await expect(navPop).toBeVisible();
  await navPop.getByRole('button', { name: '多媒体与展示' }).click();
  await page.keyboard.press('Escape');

  // 3. Timeline reverse toggle & pending node
  const tlRoot = await openComponent(page, 'timeline');
  const tlPending = example(tlRoot, 'pending');
  await expect(tlPending.locator('.rd-timeline__item--pending')).toBeVisible();
  await tlPending.getByRole('button', { name: '切换倒序' }).click();
  await expect(tlPending.locator('.rd-timeline__title').first()).toContainText('日期时间与数据引擎完备');

  // 4. Statistic & Result
  const statRoot = await openComponent(page, 'statistic');
  await expect(example(statRoot, 'basic')).toContainText('100.0');
  const resRoot = await openComponent(page, 'result');
  await expect(example(resRoot, 'http').locator('.rd-result__code')).toHaveText('404');

  // 5. Image lightbox open, zoom, and Escape close
  const imgRoot = await openComponent(page, 'image');
  const imgBasic = example(imgRoot, 'basic');
  await imgBasic.getByRole('button', { name: /预览大图/ }).click();
  const lightbox = page.locator('.rd-image-lightbox');
  await expect(lightbox).toBeVisible();
  await lightbox.getByRole('button', { name: '放大' }).click();
  await expect(lightbox.locator('.rd-image-lightbox__scale')).toHaveText('125%');
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();

  // 6. Typography copyable feedback
  const typoRoot = await openComponent(page, 'typography');
  const typoCopy = example(typoRoot, 'copyable');
  await typoCopy.getByRole('button', { name: '复制文本' }).click();
  await expect(typoCopy.getByRole('button', { name: '已复制' })).toBeVisible();

  // 7. Progress circle/dashboard, Tabs editable, and Drawer 4-side
  const progRoot = await openComponent(page, 'progress');
  await expect(example(progRoot, 'circle-dashboard').locator('.rd-progress-ring')).toHaveCount(3);

  const tabsRoot = await openComponent(page, 'tabs');
  const tabsEdit = example(tabsRoot, 'editable');
  await tabsEdit.getByRole('button', { name: '新增标签页' }).click();
  await expect(tabsEdit).toContainText('共 4 个标签页');
  await tabsEdit.getByRole('button', { name: '关闭 工作区 4' }).click();
  await expect(tabsEdit).toContainText('共 3 个标签页');

  const drawerRoot = await openComponent(page, 'drawer');
  const drawerFour = example(drawerRoot, 'four-sides');
  await drawerFour.getByRole('button', { name: /打开 left/ }).click();
  const leftDrawer = page.locator('.rd-drawer--left');
  await expect(leftDrawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(leftDrawer).toBeHidden();
});

test('F-05 Phase 6：Bento 实景首页、Theme Studio、可视缩略图目录、Props Playground 与企业级综合演练场', async ({ page }) => {
  // 1. Overview Bento stage & internal code cleanup
  await page.goto('/#/overview');
  await expect(page.locator('[data-bento-stage]')).toBeVisible();
  const overviewText = await page.locator('.overview-page').innerText();
  expect(overviewText).not.toMatch(/F-02\.4|E-03|F-01 · C-02|M1 视觉基线/);
  await page.locator('[data-bento-stage]').getByRole('button', { name: '提升进度' }).click();
  await expect(page.locator('[data-bento-stage]')).toContainText('82%');

  // 2. Floating Theme Studio: accent, radius, copy JSX, reset
  await page.locator('.rail-studio').getByRole('button', { name: '打开 Theme Studio' }).click();
  const studio = page.locator('[data-theme-studio]');
  await expect(studio).toBeVisible();
  await studio.getByRole('radio', { name: '钴蓝' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-accent', 'cobalt');
  await studio.getByRole('radio', { name: 'lg', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-radius', 'lg');
  await expect(studio.locator('.theme-studio__code')).toContainText('accent="cobalt"');
  await expect(studio.locator('.theme-studio__code')).toContainText('radius="lg"');
  await studio.getByRole('button', { name: '恢复默认主题' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-rd-accent', /.+/);
  await page.keyboard.press('Escape');
  await expect(studio).toBeHidden();

  // 3. Visual catalog thumbnails on all 70 cards
  await page.goto('/#/catalog');
  await expect(page.locator('.catalog-card__thumb')).toHaveCount(70);

  // 4. Component detail interactive Props Playground
  const btnRoot = await openComponent(page, 'button');
  const pg = btnRoot.locator('[data-playground="button"]');
  await expect(pg).toBeVisible();
  await pg.getByRole('combobox', { name: '变体' }).click();
  await page.getByRole('option', { name: 'danger', exact: true }).click();
  await expect(pg.locator('.doc-playground__canvas .rd-button')).toHaveClass(/rd-button--danger/);
  await expect(pg.locator('.doc-playground__code')).toContainText('variant="danger"');
  await pg.getByRole('button', { name: '重置参数' }).click();
  await expect(pg.locator('.doc-playground__canvas .rd-button')).toHaveClass(/rd-button--primary/);

  // 5. Enterprise Playground route & multi-section interactivity
  await page.goto('/#/playground');
  const ep = page.locator('[data-enterprise-playground]');
  await expect(ep).toBeVisible();
  await expect(ep.locator('.rd-statistic')).toHaveCount(4);
  await expect(ep.locator('.rd-datatable')).toBeVisible();
  await ep.getByRole('tab', { name: '高级表单与灰度' }).click();
  await expect(ep.locator('.rd-transfer')).toBeVisible();
  await ep.getByRole('tab', { name: '媒体、排版与状态' }).click();
  await expect(ep.locator('.rd-progress-ring')).toHaveCount(2);
  await expect(ep.locator('.rd-result')).toBeVisible();
});
