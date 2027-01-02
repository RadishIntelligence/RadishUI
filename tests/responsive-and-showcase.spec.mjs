import { test, expect } from './interaction-fixtures.mjs';

async function openComponent(page, id) {
  await page.goto(`/#/components/${id}`);
  const root = page.locator(`[data-component="${id}"]`);
  await expect(root).toBeVisible();
  return root;
}

const example = (root, id) => root.locator(`[data-example="${id}"]`);

test('F-05 Phase 5：Steps、NavMenu、Timeline、Statistic、Result、Image、Typography 与 Progress/Tabs/Drawer 深化', async ({ page }) => {
  // 1. Steps click navigation
  const stepsRoot = await openComponent(page, 'steps');
  const stepsBasic = example(stepsRoot, 'basic');
  await stepsBasic.getByRole('button', { name: /回归验收/ }).click();
  await expect(stepsBasic.locator('li[aria-current="step"]')).toContainText('回归验收');

  // 2. NavMenu collapsed popover submenu selection auto-closes popover
  const navRoot = await openComponent(page, 'nav-menu');
  const navCollapsed = example(navRoot, 'collapsed');
  await navCollapsed.locator('.rd-nav-menu[data-collapsed]').getByRole('button', { name: '组件体系' }).click();
  const navPop = page.locator('.rd-nav-menu__popover');
  await expect(navPop).toBeVisible();
  await navPop.getByRole('button', { name: '多媒体与展示' }).click();
  await expect(navPop).toBeHidden();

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

  // 5. Image lightbox open, zoom, reset view, keyboard shortcut, and Escape close
  const imgRoot = await openComponent(page, 'image');
  const imgBasic = example(imgRoot, 'basic');
  await imgBasic.getByRole('button', { name: /预览大图/ }).click();
  const lightbox = page.locator('.rd-image-lightbox');
  await expect(lightbox).toBeVisible();
  await lightbox.getByRole('button', { name: '放大' }).click();
  await expect(lightbox.locator('.rd-image-lightbox__scale')).toHaveText('125%');
  await lightbox.getByRole('button', { name: '重置视图' }).click();
  await expect(lightbox.locator('.rd-image-lightbox__scale')).toHaveText('100%');
  await page.keyboard.press('+');
  await expect(lightbox.locator('.rd-image-lightbox__scale')).toHaveText('125%');
  await page.keyboard.press('0');
  await expect(lightbox.locator('.rd-image-lightbox__scale')).toHaveText('100%');
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();

  // 6. Typography copyable feedback
  const typoRoot = await openComponent(page, 'typography');
  const typoCopy = example(typoRoot, 'copyable');
  const copyBtn = typoCopy.getByRole('button', { name: '复制文本' });
  await expect(copyBtn.locator('.rd-icon-swap__layer').nth(0)).toHaveAttribute('data-active', 'true');
  await copyBtn.click();
  const copiedBtn = typoCopy.getByRole('button', { name: '已复制' });
  await expect(copiedBtn).toBeVisible();
  await expect(copiedBtn.locator('.rd-icon-swap__layer').nth(1)).toHaveAttribute('data-active', 'true');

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

  // 3. Visual catalog thumbnails on all 72 cards
  await page.goto('/#/catalog');
  await expect(page.locator('.catalog-card__thumb')).toHaveCount(72);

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

test('容器查询：宽屏窄容器下 Pagination、Transfer、Form、Upload 与 DataTable 自动重排', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });

  // 1. Pagination: desktop wide shows jump form; constrained <= 560px switches to compact position
  const pgRoot = await openComponent(page, 'pagination');
  const pgStage = example(pgRoot, 'basic').locator('.doc-preview');
  await expect(pgStage.locator('.rd-pagination__jump')).toBeVisible();
  await expect(pgStage.locator('.rd-pagination__position')).toBeHidden();
  await pgStage.evaluate(el => { el.style.maxWidth = '480px'; });
  await expect(pgStage.locator('.rd-pagination__jump')).toBeHidden();
  await expect(pgStage.locator('.rd-pagination__position')).toBeVisible();

  // 2. Transfer: desktop wide renders 3-track grid; constrained <= 520px stacks vertically
  const trRoot = await openComponent(page, 'transfer');
  const trStage = example(trRoot, 'basic').locator('.doc-preview');
  const trGrid = trStage.locator('.rd-transfer__grid');
  const trOps = trStage.locator('.rd-transfer__ops');
  expect(await trGrid.evaluate(el => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length)).toBe(3);
  expect(await trOps.evaluate(el => getComputedStyle(el).flexDirection)).toBe('column');
  await trStage.evaluate(el => { el.style.maxWidth = '460px'; });
  expect(await trGrid.evaluate(el => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length)).toBe(1);
  expect(await trOps.evaluate(el => getComputedStyle(el).flexDirection)).toBe('row');

  // 3. Form(horizontal): desktop wide renders 2-column field; constrained <= 480px stacks cleanly
  const fmRoot = await openComponent(page, 'form');
  const fmStage = example(fmRoot, 'layout').locator('.doc-preview');
  const fmField = fmStage.locator('.rd-form[data-layout="horizontal"] .rd-field').first();
  expect(await fmField.evaluate(el => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length)).toBe(2);
  await fmStage.evaluate(el => { el.style.maxWidth = '420px'; });
  expect(await fmField.evaluate(el => getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/).length)).toBe(1);
  expect(await fmField.locator('.rd-label').evaluate(el => getComputedStyle(el).textAlign)).toBe('left');

  // 4. Upload list item: desktop wide keeps single-row flex; constrained <= 420px wraps cleanly
  const upRoot = await openComponent(page, 'upload');
  const upStage = example(upRoot, 'progress').locator('.doc-preview');
  const upItem = upStage.locator('.rd-upload__item').first();
  expect(await upItem.evaluate(el => getComputedStyle(el).flexWrap)).toBe('nowrap');
  await upStage.evaluate(el => { el.style.maxWidth = '380px'; });
  expect(await upItem.evaluate(el => getComputedStyle(el).flexWrap)).toBe('wrap');

  // 5. DataTable: controlled manual sort/filter keeps server order, and <= 560px switches to cards
  const dtRoot = await openComponent(page, 'data-table');
  const dtStage = example(dtRoot, 'controlled-responsive').locator('.doc-preview');
  const dtSummary = dtStage.locator('[data-dt-query-summary]');
  await expect(dtStage.locator('.rd-datatable__scroll')).toBeVisible();
  await expect(dtStage.locator('.rd-datatable__cards')).toBeHidden();
  await dtStage.getByRole('button', { name: '组件数' }).click();
  await expect(dtSummary).toContainText('sort=count:asc');
  await expect(dtStage.locator('th[aria-sort="ascending"]')).toHaveCount(1);
  // Manual mode preserves incoming server row order (`Button / Form` remains row 1)
  await expect(dtStage.locator('tbody tr').first()).toContainText('Button / Form');
  await dtStage.getByRole('button', { name: '筛选此列：层级' }).click();
  const filterPop = page.locator('.rd-datatable__filter-popover');
  await filterPop.getByRole('checkbox', { name: '核心' }).check();
  await filterPop.getByRole('button', { name: '确定' }).click();
  await expect(dtSummary).toContainText('filters=layer=核心');
  await expect(dtStage.locator('tbody tr')).toHaveCount(4);
  // Narrow container switches from table to stacked cards automatically
  await dtStage.evaluate(el => { el.style.maxWidth = '480px'; });
  await expect(dtStage.locator('.rd-datatable__scroll')).toBeHidden();
  await expect(dtStage.locator('.rd-datatable__cards')).toBeVisible();
  await expect(dtStage.locator('.rd-datatable__card')).toHaveCount(4);

  // Verify DataTable card fallback hides table column-visibility trigger on narrow Resources view
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/resources');
  await expect(page.locator('.resource-table .rd-datatable__cards')).toBeVisible();
  await expect(page.locator('.resource-table .rd-datatable__columns-btn')).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
});

test('展示站品牌套件：侧栏、收起态、关于弹窗、页脚与视觉基础标本正常加载', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/overview');

  const expectLoaded = async locator => {
    await expect(locator).toBeVisible();
    await expect.poll(() => locator.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  };

  // Expanded sidebar compact mark (light -> dark)
  await expectLoaded(page.locator('.rail-brand-link .brand-full .brand-art__light'));
  await expect(page.locator('.rail-brand-link .brand-full .brand-art__dark')).toBeHidden();
  await expectLoaded(page.locator('.overview-footer-signature .brand-art__light'));

  // Collapsed sidebar small icon (56px rail)
  await page.getByRole('button', { name: '收起侧栏' }).click();
  await expectLoaded(page.locator('.rail-brand-link .brand-short .brand-art__light'));
  await page.getByRole('button', { name: '展开侧栏' }).click();

  // Switch to dark theme and verify dark artwork takes over
  await page.getByRole('button', { name: '切换明暗外观' }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-rd-theme', 'dark');
  await expectLoaded(page.locator('.rail-brand-link .brand-full .brand-art__dark'));
  await expect(page.locator('.rail-brand-link .brand-full .brand-art__light')).toBeHidden();

  // About / help dialog shows vertical lockup + organization signature
  await page.getByRole('button', { name: '帮助与反馈' }).click();
  await expectLoaded(page.locator('.help-brand .brand-art__dark'));
  await expectLoaded(page.locator('.help-signature .brand-art__dark'));
  await page.keyboard.press('Escape');

  // Foundations brand specimen shows light & dark joint lockup + signature
  await page.goto('/#/foundations');
  await expectLoaded(page.locator('#brand-palette [data-rd-theme="light"] .brand-print-lockup img'));
  await expectLoaded(page.locator('#brand-palette [data-rd-theme="dark"] .brand-print-lockup img'));
});

test('高频组件深化与 Kbd：Form 透传、DataTable 列显隐、DatePicker 手输与 Kbd 原语', async ({ page }) => {
  // 1. Form disabled / readOnly propagation & explicit child override
  const formRoot = await openComponent(page, 'form');
  const propEx = example(formRoot, 'propagation');
  const nameInput = propEx.getByLabel('发布名称');
  const overrideInput = propEx.getByLabel('覆写例外（始终可编辑）');
  const channelSelect = propEx.getByLabel('通道');
  await expect(nameInput).toHaveAttribute('readonly', '');
  await expect(channelSelect).toBeDisabled();
  await expect(overrideInput).toBeEnabled();
  await expect(overrideInput).not.toHaveAttribute('readonly', '');
  await propEx.getByRole('radio', { name: '整表禁用' }).click();
  await expect(nameInput).toBeDisabled();
  await expect(overrideInput).toBeEnabled();
  await propEx.getByRole('radio', { name: '可编辑' }).click();
  await expect(nameInput).toBeEnabled();
  await expect(channelSelect).toBeEnabled();

  // 2. DataTable column visibility toolbar: toggle, hideable lock, and reset
  const dtRoot = await openComponent(page, 'data-table');
  const visEx = example(dtRoot, 'column-visibility');
  await expect(visEx.locator('thead th')).toHaveCount(4);
  await visEx.getByRole('button', { name: '显示或隐藏列' }).click();
  const colPop = page.locator('.rd-datatable__columns-popover');
  await expect(colPop).toBeVisible();
  await expect(colPop.getByRole('checkbox', { name: '模块' })).toBeDisabled();
  await colPop.getByRole('checkbox', { name: '分层' }).uncheck();
  await expect(visEx.locator('thead th')).toHaveCount(3);
  await colPop.getByRole('checkbox', { name: '备注' }).check();
  await expect(visEx.locator('thead th')).toHaveCount(4);
  await expect(visEx.locator('thead')).toContainText('备注');
  await colPop.getByRole('button', { name: '重置默认' }).click();
  await expect(visEx.locator('thead th')).toHaveCount(4);
  await expect(visEx.locator('thead')).not.toContainText('备注');
  await page.keyboard.press('Escape');

  // 3. DatePicker manual input parsing, invalid/out-of-range fallback, and readOnly
  const dpRoot = await openComponent(page, 'date-picker');
  const manualEx = example(dpRoot, 'manual-input');
  const dateInput = manualEx.getByRole('combobox', { name: /支持手输解析/ });
  await dateInput.fill('2026/12/31');
  await dateInput.press('Enter');
  await expect(manualEx).toContainText('当前日期：2026-12-31');
  await dateInput.fill('20261215');
  await dateInput.press('Enter');
  await expect(manualEx).toContainText('当前日期：2026-12-15');
  // Out-of-range / invalid input reverts safely to last valid date
  await dateInput.fill('2027-01-10');
  await dateInput.press('Enter');
  await expect(dateInput).toHaveValue('2026-12-15');
  await expect(manualEx).toContainText('当前日期：2026-12-15');
  await expect(manualEx.getByRole('combobox', { name: '只读状态' })).toHaveAttribute('readonly', '');

  // 4. Kbd component page & interactive playground
  const kbdRoot = await openComponent(page, 'kbd');
  await expect(example(kbdRoot, 'basic').locator('kbd.rd-kbd')).toHaveCount(5);
  const kbdPg = kbdRoot.locator('[data-playground="kbd"]');
  await expect(kbdPg).toBeVisible();
  await expect(kbdPg.locator('.doc-playground__canvas kbd.rd-kbd')).toHaveText('⌘K');
});
