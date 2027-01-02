import { test, expect } from './interaction-fixtures.mjs';

async function openComponent(page, id) {
  await page.goto(`/#/components/${id}`);
  const root = page.locator(`[data-component="${id}"]`);
  await expect(root).toBeVisible();
  return root;
}

const example = (root, id) => root.locator(`[data-example="${id}"]`);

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

  // 4. Spin container overlay marks aria-busy + inert, supports 400ms delay + cancel action & reduced-motion
  const spinRoot = await openComponent(page, 'spin');
  const spinEx = example(spinRoot, 'container');
  const spinWrap = spinEx.locator('.rd-spin--container');
  await expect(spinWrap).toHaveAttribute('aria-busy', 'true');
  await expect(spinWrap.locator('.rd-spin__content')).toHaveAttribute('inert', '');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await spinWrap.locator('.rd-spin__ring').evaluate(el => getComputedStyle(el).animationName)).toBe('none');
  expect(await spinWrap.locator('.rd-spin__content').evaluate(el => getComputedStyle(el).transitionDuration)).toBe('0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await spinEx.getByRole('button', { name: '停止加载' }).click();
  await expect(spinWrap).not.toHaveAttribute('aria-busy', 'true');
  await expect(spinWrap.locator('.rd-spin__content')).not.toHaveAttribute('inert', '');

  const spinDelayEx = example(spinRoot, 'delay');
  await spinDelayEx.getByRole('button', { name: '延迟 400ms 显示' }).click();
  await expect(spinDelayEx.locator('.rd-spin__overlay')).toBeHidden();
  await expect(spinDelayEx.locator('.rd-spin__overlay')).toBeVisible();
  const spinBounds = await spinDelayEx.evaluate(ex => {
    const c = ex.querySelector('.rd-spin--container')?.getBoundingClientRect();
    const b = ex.querySelector('.rd-spin__action button')?.getBoundingClientRect();
    return Boolean(c && b && b.top >= c.top - 1 && b.bottom <= c.bottom + 1);
  });
  expect(spinBounds).toBe(true);
  await spinDelayEx.getByRole('button', { name: '取消等待' }).click();
  await expect(spinDelayEx.locator('.rd-spin__overlay')).toBeHidden();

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
  const fadeViewport = example(saRoot, 'fade').locator('.rd-scroll-area__viewport');
  await expect(fadeViewport).toHaveAttribute('data-fade', '');
  await expect(fadeViewport).toHaveAttribute('data-fade-bottom', '');
  await expect(fadeViewport).not.toHaveAttribute('data-fade-top', '');
  await fadeViewport.evaluate(el => { el.scrollTop = 48; el.dispatchEvent(new Event('scroll')); });
  await expect(fadeViewport).toHaveAttribute('data-fade-top', '');
  await expect(fadeViewport).toHaveAttribute('data-fade-bottom', '');
  await fadeViewport.evaluate(el => { el.scrollTop = el.scrollHeight; el.dispatchEvent(new Event('scroll')); });
  await expect(fadeViewport).toHaveAttribute('data-fade-top', '');
  await expect(fadeViewport).not.toHaveAttribute('data-fade-bottom', '');
});

test('F-05 Phase 2-A：Input.Password、showCount、CheckboxGroup、Form 布局与 FormList', async ({ page }) => {
  // 1. Input.Password visibility toggle & controlled PasswordInput
  const inputRoot = await openComponent(page, 'input');
  const pwEx = example(inputRoot, 'password');
  const secretInput = pwEx.getByLabel('访问密钥');
  await expect(secretInput).toHaveAttribute('type', 'password');
  const toggleBtn = pwEx.getByRole('button', { name: '显示密码' }).first();
  await expect(toggleBtn.locator('.rd-icon-swap__layer').nth(0)).toHaveAttribute('data-active', 'true');
  await toggleBtn.click();
  await expect(secretInput).toHaveAttribute('type', 'text');
  const hideBtn = pwEx.getByRole('button', { name: '隐藏密码' }).first();
  await expect(hideBtn).toHaveAttribute('aria-pressed', 'true');
  await expect(hideBtn.locator('.rd-icon-swap__layer').nth(1)).toHaveAttribute('data-active', 'true');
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
  // Cross-month range should highlight start/end once across dual panels (never on outside cells)
  await drpBasic.locator('.rd-picker__trigger').click();
  const drpOpen = page.locator('.rd-range-picker__popover[data-state="open"]');
  await drpOpen.locator('[data-date="2026-12-28"]:not([data-outside])').click();
  await drpOpen.locator('[data-date="2027-01-03"]:not([data-outside])').click();
  await expect(drpBasic).toContainText('2026-12-28 至 2027-01-03');
  await drpBasic.locator('.rd-picker__trigger').click();
  await expect(drpOpen.locator('[data-range-start]')).toHaveCount(1);
  await expect(drpOpen.locator('[data-range-end]')).toHaveCount(1);
  // Keyboard grid navigation inside dual-month DateRangePicker
  const dec28 = drpOpen.locator('[data-date="2026-12-28"]:not([data-outside])');
  await dec28.focus();
  await page.keyboard.press('ArrowRight');
  await expect(drpOpen.locator('[data-date="2026-12-29"]:not([data-outside])')).toBeFocused();
  await page.keyboard.press('Escape');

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

  // 2. TreeSelect single pick, multiple +N overflow, and cascaded chip removal
  const tsRoot = await openComponent(page, 'tree-select');
  const tsBasic = example(tsRoot, 'basic');
  await tsBasic.locator('.rd-multiselect__trigger').click();
  await page.locator('.rd-tree-select__popover [data-tree-key="roadmap"]').click();
  await expect(tsBasic).toContainText('当前值：roadmap');
  await expect(page.locator('.rd-tree-select__popover')).toBeHidden();
  const tsMulti = example(tsRoot, 'multiple');
  await expect(tsMulti.locator('.rd-multiselect__overflow')).toHaveText('+1');
  await tsMulti.locator('.rd-multiselect__trigger').click();
  const tsPop = page.locator('.rd-tree-select__popover[data-state="open"]');
  await expect(tsPop).toBeVisible();
  await tsPop.locator('[data-tree-key="react"] input[type="checkbox"]').check();
  await expect(tsPop.locator('[data-tree-key="react"]')).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('.rd-tree-select__popover')).toBeHidden();
  await tsMulti.getByRole('button', { name: '移除 Tree.tsx' }).click();
  await tsMulti.locator('.rd-multiselect__trigger').click();
  await expect(tsPop.locator('[data-tree-key="react"]')).toHaveAttribute('aria-checked', 'mixed');
  await page.keyboard.press('Escape');
  await expect(page.locator('.rd-tree-select__popover')).toBeHidden();

  // 3. DataTable sorting, header filtering, filtered select-all preservation, and expandable tree rows
  const dtRoot = await openComponent(page, 'data-table');
  const dtEngine = example(dtRoot, 'engine');
  await expect(dtEngine.locator('.rd-datatable__scroll')).not.toHaveCSS('border-top-left-radius', '0px');
  await dtEngine.getByRole('button', { name: '组件数' }).click();
  await expect(dtEngine.locator('tbody tr').first()).toContainText('Calendar / Picker');
  // Filter to 日期 (hiding pre-selected r1), toggle Select All, and verify hidden r1 is preserved
  await dtEngine.getByRole('button', { name: '筛选此列：层级' }).click();
  const filterPop = page.locator('.rd-datatable__filter-popover');
  await filterPop.getByRole('checkbox', { name: '日期' }).check();
  await filterPop.getByRole('button', { name: '确定' }).click();
  await expect(dtEngine.locator('tbody tr')).toHaveCount(1);
  await dtEngine.getByRole('checkbox', { name: '全选当前行' }).check();
  await expect(dtEngine).toContainText('已选 2 / 4 行');
  await dtEngine.getByRole('checkbox', { name: '全选当前行' }).uncheck();
  await expect(dtEngine).toContainText('已选 1 / 4 行');
  await dtEngine.getByRole('button', { name: '筛选此列：层级' }).click();
  await filterPop.getByRole('button', { name: '重置' }).click();
  await dtEngine.getByRole('button', { name: '筛选此列：层级' }).click();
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
