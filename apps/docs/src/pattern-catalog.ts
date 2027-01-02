import { patternTitles, type PatternId } from './pattern-titles.ts';

export type { PatternId } from './pattern-titles.ts';
export type PatternGroupId = 'browse' | 'forms' | 'feedback';

export interface PatternText {
  zh: string;
  en: string;
}

export interface PatternEntry {
  id: PatternId;
  title: PatternText;
  summary: PatternText;
  group: PatternGroupId;
  whenToUse: readonly PatternText[];
  states: readonly { title: PatternText; text: PatternText }[];
  keyboard: readonly { title: PatternText; text: PatternText }[];
  /** Component ids composed by this pattern; every id must be stable and have a detail page. */
  components: readonly string[];
  adoptedIn: readonly { href: string; label: PatternText }[];
  related: readonly PatternId[];
}

export const patternGroups = [
  { id: 'browse', label: '浏览与检索', labelEn: 'Browse & find' },
  { id: 'forms', label: '表单与设置', labelEn: 'Forms & settings' },
  { id: 'feedback', label: '反馈与保护', labelEn: 'Feedback & safeguards' },
] as const;

export const patternSections = [
  { id: 'doc-overview', label: '何时使用', labelEn: 'When to use' },
  { id: 'doc-composition', label: '组成', labelEn: 'Composition' },
  { id: 'doc-example', label: '示例', labelEn: 'Example' },
  { id: 'doc-states', label: '状态', labelEn: 'States' },
  { id: 'doc-keyboard', label: '键盘与可访问性', labelEn: 'Keyboard and accessibility' },
  { id: 'doc-adopted', label: '采用位置', labelEn: 'Adopted in' },
  { id: 'doc-related', label: '相关模式与组件', labelEn: 'Related patterns and components' },
] as const;

export const patternCatalog: readonly PatternEntry[] = [
  {
    id: 'resource-browser',
    title: patternTitles['resource-browser'],
    summary: {
      zh: '筛选、浏览资源列表，在不离开列表的情况下查看详情；窄屏把详情变为抽屉。',
      en: 'Filter and browse a resource list, inspect details without leaving the list, and move details into a drawer on narrow screens.',
    },
    group: 'browse',
    whenToUse: [
      { zh: '对象数量超过一屏，用户需要按类型、状态或关键词缩小范围。', en: 'The collection spans more than one screen and users need to narrow it by type, status, or keyword.' },
      { zh: '列表与详情需要并置，但窄屏无法同时容纳两栏。', en: 'List and details need to sit together, but narrow screens cannot hold both columns.' },
      { zh: '删除、恢复等操作应留在列表上下文中完成。', en: 'Actions such as delete or restore should stay within the list context.' },
    ],
    states: [
      { title: { zh: '默认', en: 'Default' }, text: { zh: '表格或移动列表显示选中行，详情面板保持同步。', en: 'The table or mobile list keeps a selected row in sync with the detail panel.' } },
      { title: { zh: '无结果', en: 'No matches' }, text: { zh: '保留筛选条件，用共享 Empty 展示清除动作。', en: 'Keep the active filters and show the shared Empty state with a clear action.' } },
      { title: { zh: '窄屏', en: 'Narrow screen' }, text: { zh: '详情改为抽屉，关闭后焦点回到触发行。', en: 'Details move into a drawer and focus returns to the triggering row when it closes.' } },
      { title: { zh: '加载或读取失败', en: 'Loading or load error' }, text: { zh: '在列表区域显示重试或错误提示，不用空数据伪装成功。', en: 'Show a retry or error notice in the list area instead of disguising failure as empty data.' } },
    ],
    keyboard: [
      { title: { zh: '选中与操作', en: 'Selection and actions' }, text: { zh: '列表行和行操作保持独立可访问名称，选中态不只靠颜色。', en: 'List rows and row actions keep independent accessible names, and selection is not conveyed by color alone.' } },
      { title: { zh: '详情抽屉', en: 'Detail drawer' }, text: { zh: '抽屉打开后焦点进入内容，Escape 关闭并回到触发行。', en: 'Focus moves into the drawer when it opens; Escape closes it and returns focus to the triggering row.' } },
      { title: { zh: '筛选', en: 'Filters' }, text: { zh: '筛选控件使用字段标签，清除动作可通过键盘到达。', en: 'Filter controls use field labels and the clear action is keyboard reachable.' } },
    ],
    components: ['input', 'select', 'button', 'table', 'status-badge', 'tag', 'empty', 'pagination', 'drawer', 'description-list'],
    adoptedIn: [{ href: '#/resources', label: { zh: '资源库', en: 'Resources' } }],
    related: ['create-resource-dialog', 'destructive-confirmation', 'async-state-recovery'],
  },
  {
    id: 'settings-form',
    title: patternTitles['settings-form'],
    summary: {
      zh: '用分区表单编辑多项偏好，始终显示未保存或已保存状态，并在离开前保护草稿。',
      en: 'Edit several preferences in a sectioned form, always show dirty or saved state, and protect the draft before leaving.',
    },
    group: 'forms',
    whenToUse: [
      { zh: '多项设置一次保存，而不是每项即时生效。', en: 'Several settings save together instead of taking effect immediately one by one.' },
      { zh: '设置项需要分组浏览，用户不必一次面对全部字段。', en: 'Settings need grouped browsing so users do not face every field at once.' },
      { zh: '保存需要校验、错误反馈或恢复默认。', en: 'Saving needs validation, error feedback, or restore-defaults.' },
    ],
    states: [
      { title: { zh: '干净', en: 'Clean' }, text: { zh: '保存按钮禁用，状态播报「所有更改已保存」。', en: 'The save button is disabled and the status announces that all changes are saved.' } },
      { title: { zh: '有未保存更改', en: 'Dirty' }, text: { zh: '保存按钮启用，状态变为「有未保存的更改」。', en: 'The save button is enabled and the status changes to unsaved changes.' } },
      { title: { zh: '保存中或失败', en: 'Saving or failure' }, text: { zh: '禁用重复提交，失败时保留草稿并显示 InlineAlert。', en: 'Prevent duplicate submission; on failure keep the draft and show InlineAlert.' } },
      { title: { zh: '恢复默认', en: 'Restore defaults' }, text: { zh: '先确认再覆盖草稿，恢复后仍按未保存状态处理。', en: 'Confirm before overwriting the draft; the restored values still count as unsaved.' } },
    ],
    keyboard: [
      { title: { zh: '保存状态', en: 'Save status' }, text: { zh: '状态文本使用 aria-live，保存后焦点移到状态。', en: 'The status text uses aria-live and receives focus after saving.' } },
      { title: { zh: '字段顺序', en: 'Field order' }, text: { zh: 'Tab 顺序按字段分组推进，Switch 和数值输入保持原生键盘行为。', en: 'Tab order follows field groups; switches and numeric input keep their native keyboard behavior.' } },
      { title: { zh: '离开保护', en: 'Leave guard' }, text: { zh: '未保存时导航离开会触发确认，返回后草稿仍在。', en: 'Navigating away with unsaved changes asks for confirmation and keeps the draft on return.' } },
    ],
    components: ['tabs', 'form-field', 'radio-group', 'input-number', 'switch', 'checkbox', 'button'],
    adoptedIn: [{ href: '#/settings', label: { zh: '外观与偏好', en: 'Preferences' } }],
    related: ['create-resource-dialog', 'destructive-confirmation', 'inline-draft-safeguard'],
  },
  {
    id: 'create-resource-dialog',
    title: patternTitles['create-resource-dialog'],
    summary: {
      zh: '在列表上下文中新建资源，校验名称与标签、附加本地文件，并在关闭后把焦点交还入口。',
      en: 'Create a resource within the list context, validate name and tags, attach local files, and return focus to the opener when closed.',
    },
    group: 'forms',
    whenToUse: [
      { zh: '新建流程较短，用户不应离开当前列表。', en: 'The creation flow is short enough that users should not leave the current list.' },
      { zh: '需要多个字段、标签或附件，但不需要完整页面。', en: 'Several fields, tags, or attachments are needed without a full page.' },
      { zh: '创建成功后应立刻看到新项或收到明确反馈。', en: 'After creation the new item or a clear confirmation should appear immediately.' },
    ],
    states: [
      { title: { zh: '关闭或打开', en: 'Closed or open' }, text: { zh: '打开时焦点进入名称字段，关闭后回到入口。', en: 'Opening moves focus to the name field; closing returns it to the opener.' } },
      { title: { zh: '校验错误', en: 'Validation errors' }, text: { zh: '名称、标签或附件错误显示在对应字段，提交聚焦首个错误。', en: 'Name, tag, or attachment errors appear on their fields, and submission focuses the first error.' } },
      { title: { zh: '上传进度或失败', en: 'Upload progress or failure' }, text: { zh: '进度显示在附件行，失败时保留已选文件并说明原因。', en: 'Progress stays on the attachment row; failure keeps selected files and explains why.' } },
      { title: { zh: '保存成功', en: 'Saved' }, text: { zh: '关闭对话框、更新列表并播报结果。', en: 'Close the dialog, update the list, and announce the result.' } },
    ],
    keyboard: [
      { title: { zh: '初始焦点', en: 'Initial focus' }, text: { zh: 'Dialog 初始焦点落在名称字段，Tab 保持在对话框内。', en: 'The dialog initially focuses the name field and keeps Tab inside.' } },
      { title: { zh: '关闭与校验', en: 'Close and validation' }, text: { zh: 'Escape 关闭并回到触发按钮；提交时聚焦首个无效字段。', en: 'Escape closes and returns focus to the trigger; submission focuses the first invalid field.' } },
      { title: { zh: '标签与附件', en: 'Tags and attachments' }, text: { zh: 'TagInput 使用 Enter 添加、空输入 Backspace 删除；附件移除后焦点留在列表。', en: 'TagInput adds with Enter and removes with Backspace on an empty draft; removing an attachment keeps focus in the list.' } },
    ],
    components: ['dialog', 'form', 'form-field', 'input', 'select', 'textarea', 'tag-input', 'upload', 'checkbox', 'button'],
    adoptedIn: [{ href: '#/resources', label: { zh: '资源库 · 新建资源', en: 'Resources · New resource' } }],
    related: ['resource-browser', 'settings-form'],
  },
  {
    id: 'destructive-confirmation',
    title: patternTitles['destructive-confirmation'],
    summary: {
      zh: '在删除、恢复或放弃未保存更改前，用确认对话框说明后果，并把焦点留在安全位置。',
      en: 'Before deleting, restoring, or discarding unsaved changes, confirm the consequence in a dialog and keep focus in a safe place.',
    },
    group: 'feedback',
    whenToUse: [
      { zh: '操作不可逆或难以恢复。', en: 'The action is irreversible or hard to recover.' },
      { zh: '操作会丢弃未保存的更改。', en: 'The action would discard unsaved changes.' },
      { zh: '需要明确说明影响范围后再执行。', en: 'The impact needs to be stated before the action runs.' },
    ],
    states: [
      { title: { zh: '关闭', en: 'Closed' }, text: { zh: '触发按钮保留在上下文中。', en: 'The trigger stays in its original context.' } },
      { title: { zh: '打开', en: 'Open' }, text: { zh: '标题、说明与具体对象同时出现，取消是安全默认。', en: 'Title, description, and the affected object appear together; cancel is the safe default.' } },
      { title: { zh: '取消', en: 'Cancel' }, text: { zh: '关闭对话框并回到触发按钮。', en: 'Close the dialog and return focus to the trigger.' } },
      { title: { zh: '确认或失败', en: 'Confirmed or failed' }, text: { zh: '关闭后播报结果；失败时保留对象并提供重试。', en: 'Announce the result after closing; on failure keep the object and offer retry.' } },
    ],
    keyboard: [
      { title: { zh: '安全默认', en: 'Safe default' }, text: { zh: '初始焦点落在取消或对话框本身，Escape 等同取消。', en: 'Initial focus lands on cancel or the dialog itself, and Escape acts as cancel.' } },
      { title: { zh: '动词', en: 'Verb' }, text: { zh: '确认按钮有明确动词，不用「确定」掩盖后果。', en: 'The confirm button uses a specific verb instead of hiding the consequence behind OK.' } },
      { title: { zh: '结果', en: 'Result' }, text: { zh: '操作结果通过状态或 Toast 播报，焦点不落到已删除内容。', en: 'Announce the result through status or Toast; focus never lands on removed content.' } },
    ],
    components: ['confirm-dialog', 'button', 'inline-alert'],
    adoptedIn: [
      { href: '#/resources', label: { zh: '资源库 · 删除 / 恢复', en: 'Resources · Delete / restore' } },
      { href: '#/document/button-guidelines', label: { zh: '文档编辑 · 放弃修改', en: 'Document editing · Discard changes' } },
    ],
    related: ['resource-browser', 'create-resource-dialog', 'inline-draft-safeguard'],
  },
  {
    id: 'async-state-recovery',
    title: patternTitles['async-state-recovery'],
    summary: {
      zh: '严格区分加载中、空数据、读取失败与 404 缺失态，不把错误伪装成空列表，并提供就地重试与恢复入口。',
      en: 'Separate loading, empty data, load errors, and 404 views without disguising errors as empty lists, offering in-place retry and recovery.',
    },
    group: 'feedback',
    whenToUse: [
      {
        zh: '页面或列表依赖异步数据、本地存储读取或路由参数解析。',
        en: 'A page or list depends on async data, local storage parsing, or route parameters.',
      },
      {
        zh: '需要让用户一眼分清「还没加载完」「真没有数据」与「读取出错」。',
        en: 'Users need to tell loading, genuinely empty data, and read failures apart immediately.',
      },
      {
        zh: '出错后仍要保留可操作的重试或安全恢复路径。',
        en: 'Errors should keep an actionable retry or safe recovery path in context.',
      },
    ],
    states: [
      {
        title: { zh: '加载中', en: 'Loading' },
        text: {
          zh: '使用共享 Spin 配合 aria-busy / status 播报进度，避免空表闪烁。',
          en: 'Render shared Spin with aria-busy / status so the layout does not flash an empty table.',
        },
      },
      {
        title: { zh: '空数据', en: 'Empty' },
        text: {
          zh: '确认请求成功且列表为空时，再用共享 Empty 引导新建或清筛选。',
          en: 'Show shared Empty only after loading succeeds with zero items, offering create or reset actions.',
        },
      },
      {
        title: { zh: '读取失败', en: 'Load error' },
        text: {
          zh: '使用 Result status="error" 呈现具体原因，并提供重试与安全恢复按钮。',
          en: 'Use Result status="error" to explain the failure with retry and safe recovery buttons.',
        },
      },
      {
        title: { zh: '对象缺失（404）', en: 'Missing item (404)' },
        text: {
          zh: '路径指向不存在的对象时使用 Result status="404" 引导返回上级列表。',
          en: 'When a route points to a missing record, show Result status="404" with a link back to the list.',
        },
      },
    ],
    keyboard: [
      {
        title: { zh: '状态播报', en: 'Live announcements' },
        text: {
          zh: 'Spin 与空态使用 status，错误 Result 使用 role="alert" 及时通知辅助技术。',
          en: 'Spin and empty states use status, while error Result announces via role="alert".',
        },
      },
      {
        title: { zh: '可到达恢复操作', en: 'Reachable recovery' },
        text: {
          zh: '重试、恢复与返回按钮保留标准焦点环，恢复成功后焦点落回内容区。',
          en: 'Retry, recovery, and back buttons keep visible focus rings and return to content after recovery.',
        },
      },
    ],
    components: ['spin', 'skeleton', 'result', 'empty', 'button', 'card', 'inline-alert'],
    adoptedIn: [
      { href: '#/resources', label: { zh: '资源库 · 读取与异常恢复', en: 'Resources · Loading & error recovery' } },
      { href: '#/document/welcome', label: { zh: '文档 · 缺失资源兜底', en: 'Documents · Missing resource fallback' } },
    ],
    related: ['resource-browser', 'destructive-confirmation'],
  },
  {
    id: 'inline-draft-safeguard',
    title: patternTitles['inline-draft-safeguard'],
    summary: {
      zh: '对可逆或仅影响未保存草稿的重置操作，用原地 Popconfirm 替代重量级弹窗，并配合 Badge 标记草稿状态。',
      en: 'Use an inline Popconfirm instead of a heavy modal for reversible or draft-only resets, paired with a Badge marking unsaved changes.',
    },
    group: 'forms',
    whenToUse: [
      {
        zh: '操作会覆盖当前未保存草稿，但不会立即销毁已持久化数据。',
        en: 'The action overwrites an unsaved draft without destroying persisted data immediately.',
      },
      {
        zh: '用户需要在原地快速确认并继续留在当前表单上下文。',
        en: 'Users should confirm in place and stay inside the current form context.',
      },
      {
        zh: '需要与不可逆删除的 ConfirmDialog 形成清晰的视觉与交互轻重分级。',
        en: 'You need clear weight separation from ConfirmDialog used for irreversible deletes.',
      },
    ],
    states: [
      {
        title: { zh: '已保存', en: 'Clean' },
        text: {
          zh: 'Badge 呈现中性已保存态，保存按钮禁用。',
          en: 'Badge shows a calm saved state and the save button stays disabled.',
        },
      },
      {
        title: { zh: '有未保存草稿', en: 'Dirty draft' },
        text: {
          zh: 'Badge 切换为 warning 状态点提醒未保存，保存按钮启用。',
          en: 'Badge switches to a warning status dot and enables the save button.',
        },
      },
      {
        title: { zh: '原地气泡确认', en: 'Inline Popconfirm' },
        text: {
          zh: '点击恢复默认弹出 Popconfirm 说明仅覆盖草稿；取消直接回焦触发按钮。',
          en: 'Clicking restore opens Popconfirm stating only the draft is replaced; cancel returns focus to the trigger.',
        },
      },
      {
        title: { zh: '确认重置', en: 'Reset confirmed' },
        text: {
          zh: '草稿恢复默认值并保留未保存状态，等待用户显式点击保存。',
          en: 'The draft resets to defaults and remains unsaved until the user explicitly saves.',
        },
      },
    ],
    keyboard: [
      {
        title: { zh: '无滚动回焦', en: 'Scroll-safe focus return' },
        text: {
          zh: 'Escape 或点击取消关闭气泡，焦点无滚动回到触发按钮。',
          en: 'Escape or Cancel closes the popover and returns focus to the trigger without scrolling.',
        },
      },
      {
        title: { zh: '清晰动词', en: 'Explicit action verb' },
        text: {
          zh: '确认按钮写明具体动作（如「确认恢复」），避免含糊的「确定」。',
          en: 'The confirm button names the concrete action rather than a vague OK.',
        },
      },
    ],
    components: ['popconfirm', 'badge', 'button', 'input-number', 'switch', 'form-field'],
    adoptedIn: [{ href: '#/settings', label: { zh: '外观与偏好 · 恢复默认', en: 'Preferences · Restore defaults' } }],
    related: ['settings-form', 'destructive-confirmation'],
  },
  {
    id: 'batch-table-actions',
    title: patternTitles['batch-table-actions'],
    summary: {
      zh: '在数据表中结合日期区间筛选、列显隐与行多选，按勾选态浮现批量操作栏，并保护只读行与破坏性批量删除。',
      en: 'Combine date-range filtering, column visibility, and row selection in a DataTable with a contextual batch bar that protects read-only rows and confirms bulk deletes.',
    },
    group: 'browse',
    whenToUse: [
      {
        zh: '列表包含多条记录，用户需要一次勾选多项执行状态流转或批量清理。',
        en: 'Users need to select multiple records in a table to update status or delete items together.',
      },
      {
        zh: '列表数据含时间维度与可选元数据列，需要按更新时间筛选并自定义显示列。',
        en: 'Records include timestamps and optional metadata columns that benefit from date-range filtering and column visibility.',
      },
      {
        zh: '部分记录为只读状态，不能参与批量修改或删除。',
        en: 'Some records are read-only and must stay excluded from batch mutations.',
      },
    ],
    states: [
      {
        title: { zh: '未勾选', en: 'No selection' },
        text: {
          zh: '顶部工具栏保持安静，仅展示列显隐入口，不提前占据批量按钮空间。',
          en: 'The toolbar stays quiet with only the column-visibility trigger until rows are selected.',
        },
      },
      {
        title: { zh: '批量已选', en: 'Rows selected' },
        text: {
          zh: '工具栏左侧浮现已选计数 Badge、批量标记就绪、批量删除与取消选择按钮。',
          en: 'A contextual bar appears with the selected count Badge, mark-ready, bulk-delete, and clear-selection actions.',
        },
      },
      {
        title: { zh: '只读行保护', en: 'Read-only safeguard' },
        text: {
          zh: '只读行的行选复选框禁用，全选不会将其纳入批量操作集合。',
          en: 'Read-only rows keep disabled checkboxes so select-all never includes them.',
        },
      },
      {
        title: { zh: '批量删除确认', en: 'Bulk delete confirmation' },
        text: {
          zh: '批量删除必须经 ConfirmDialog 写明受影响条数，取消回焦，确认后清空勾选并播报结果。',
          en: 'Bulk delete opens ConfirmDialog naming the affected count; cancel returns focus, and confirm clears selection and announces the outcome.',
        },
      },
    ],
    keyboard: [
      {
        title: { zh: '全选与半选', en: 'Select all and indeterminate' },
        text: {
          zh: '表头全选复选框以 aria-checked="mixed" 表达部分选中，方向键与空格可完成逐行勾选。',
          en: 'The header checkbox exposes aria-checked="mixed" for partial selection, and every row checkbox is reachable by keyboard.',
        },
      },
      {
        title: { zh: '日期筛选与列设置', en: 'Date filter and column menu' },
        text: {
          zh: 'DateRangePicker 与列显隐浮层均支持键盘打开、Escape 关闭并无滚动回焦。',
          en: 'Both DateRangePicker and the column-visibility popover open by keyboard and dismiss on Escape with scroll-safe focus return.',
        },
      },
    ],
    components: ['data-table', 'date-range-picker', 'confirm-dialog', 'badge', 'button', 'inline-alert'],
    adoptedIn: [{ href: '#/resources', label: { zh: '资源库 · 批量操作与日期筛选', en: 'Resources · Batch actions & date filter' } }],
    related: ['resource-browser', 'destructive-confirmation'],
  },
  {
    id: 'multi-step-wizard',
    title: patternTitles['multi-step-wizard'],
    summary: {
      zh: '用 Steps 把较长的创建或发布流程拆为分步表单：每步独立校验、允许回退修改且保留草稿，末步汇总核对后再提交。',
      en: 'Split longer creation or publishing flows into steps with Steps: validate each step independently, allow back-navigation with draft preservation, and review before submitting.',
    },
    group: 'forms',
    whenToUse: [
      {
        zh: '表单字段较多且存在先后依赖，拆分为 2–4 个清晰阶段能降低一次填写负担。',
        en: 'A form has enough fields or sequential decisions that 2 to 4 clear stages reduce cognitive load.',
      },
      {
        zh: '提交前需要给用户一个集中核对摘要的确认步骤。',
        en: 'Users benefit from a consolidated review step before committing.',
      },
      {
        zh: '简单 2–3 字段创建优先使用单步对话框，不为了分步而分步。',
        en: 'Prefer a single-step dialog when only 2–3 simple fields are needed.',
      },
    ],
    states: [
      {
        title: { zh: '步骤推进', en: 'Step progression' },
        text: {
          zh: 'Steps 标示当前步与已完成步，下一步按钮推动流程前进。',
          en: 'Steps highlights the current and completed stages while Next advances the flow.',
        },
      },
      {
        title: { zh: '当前步校验失败', en: 'Step validation error' },
        text: {
          zh: '必填或格式错误时停留在当前步，Steps 标为 error 态，错误以 FormField alert 播报并聚焦出错字段。',
          en: 'Validation errors keep the user on the current step, mark Steps as error, announce via FormField alert, and focus the invalid field.',
        },
      },
      {
        title: { zh: '回退保草稿', en: 'Back with preserved draft' },
        text: {
          zh: '点击上一步或已完成步骤节点可随时回到前面修改，已填写内容不丢失。',
          en: 'Clicking Back or any completed step lets users revisit earlier inputs without losing their draft.',
        },
      },
      {
        title: { zh: '末步核对确认', en: 'Final review & submit' },
        text: {
          zh: '使用 DescriptionList 呈现完整摘要，提交失败时原地展示 InlineAlert 并保留全部草稿。',
          en: 'DescriptionList summarizes all fields; save failures show InlineAlert in place while keeping the draft intact.',
        },
      },
    ],
    keyboard: [
      {
        title: { zh: '步骤导航', en: 'Step navigation' },
        text: {
          zh: '已完成步骤为可聚焦原生按钮，支持 Enter / Space 跳回；未来步骤不可跳过校验直接激活。',
          en: 'Completed steps render as focusable buttons activated with Enter or Space, while future steps cannot bypass validation.',
        },
      },
      {
        title: { zh: '对话框焦点管理', en: 'Dialog focus management' },
        text: {
          zh: '打开聚焦首字段，Escape 取消并回到触发入口；校验失败时焦点立即回到出错控件。',
          en: 'Opening focuses the first field, Escape closes and returns focus to the trigger, and validation errors move focus straight to the invalid control.',
        },
      },
    ],
    components: ['steps', 'dialog', 'form-field', 'input', 'select', 'tag-input', 'checkbox', 'description-list', 'button'],
    adoptedIn: [{ href: '#/resources', label: { zh: '资源库 · 分步新建向导', en: 'Resources · Guided create wizard' } }],
    related: ['create-resource-dialog', 'settings-form'],
  },
  {
    id: 'ai-agent-workspace',
    title: patternTitles['ai-agent-workspace'],
    summary: {
      zh: '用 Resizable 双栏组织 AI 对话流与代码画布：整合思考折叠、待审批计划卡、/ 快捷命令输入与 Diff 预览，全链路保持纯 UI 协议与人工确认。',
      en: 'Pair an AI conversation pane with a live code canvas via Resizable, combining collapsible reasoning traces, approval plan cards, / slash commands, and diff previews without coupling to any LLM runtime.',
    },
    group: 'feedback',
    whenToUse: [
      {
        zh: '用户需要通过自然语言或 `/` 快捷指令检索资产、生成方案并在执行前人工审查。',
        en: 'Users issue natural-language or `/` commands to retrieve assets, review plans, and approve actions explicitly.',
      },
      {
        zh: '需要同时呈现左侧对话过程与右侧关联组件、代码或 Diff 变更，且窄屏可自动纵向折叠。',
        en: 'Both the conversation thread and a companion code or diff canvas should stay visible side by side and stack on narrow viewports.',
      },
      {
        zh: '共享组件层保持纯 UI 协议（Props + Callback），业务模型请求与流式传输留在消费产品侧。',
        en: 'Shared components stay strictly UI-only (props and callbacks) while LLM requests and streaming transports live in the consuming app.',
      },
    ],
    states: [
      {
        title: { zh: '思考中与收敛', en: 'Thinking and collapsed' },
        text: {
          zh: 'ReasoningSteps 在进行态展开并呈现微光脉冲，完成后收敛为带等宽耗时的折叠胶囊，避免刷屏。',
          en: 'ReasoningSteps expands with a subtle shimmer while thinking and collapses into a compact timed pill when done.',
        },
      },
      {
        title: { zh: '待审批计划', en: 'Pending approval' },
        text: {
          zh: 'PlanCard 以主标题居左、状态居右呈现嵌套步骤清单，底栏保留唯一主按钮并支持 ⌘↵ 快捷批准。',
          en: 'PlanCard follows DR-12 header hierarchy with a nested checklist and a single primary approval CTA supporting ⌘↵.',
        },
      },
      {
        title: { zh: '执行成功或取消', en: 'Executed or dismissed' },
        text: {
          zh: '批准后任务清单更新为 done 并用 toast() 播报结果；取消则标记 rejected 并保留历史记录可追溯。',
          en: 'Approval marks tasks done and announces the outcome with toast(); dismissal marks the card rejected in history.',
        },
      },
      {
        title: { zh: '流式与回底控制', en: 'Streaming and scroll pin' },
        text: {
          zh: 'PromptInput 在流式态切换为停止按钮；Conversation 在用户上翻历史时停止抢滚并浮现回到底部按钮。',
          en: 'PromptInput switches into a stop action while streaming; Conversation pauses auto-scroll when scrolled up and offers a jump button.',
        },
      },
    ],
    keyboard: [
      {
        title: { zh: '快捷指令与提交', en: 'Slash commands and submit' },
        text: {
          zh: 'PromptInput 支持 Enter 提交、Shift+Enter 换行，输入 `/` 弹出菜单后可用方向键、Enter / Tab 选中与 Escape 关闭。',
          en: 'PromptInput submits on Enter, inserts newlines on Shift+Enter, and navigates the `/` menu via arrow keys, Enter/Tab, and Escape.',
        },
      },
      {
        title: { zh: '分栏与审批快捷键', en: 'Split pane and approval shortcut' },
        text: {
          zh: 'Resizable 分隔手柄支持方向键与 Shift 1% 微调；聚焦待审批 PlanCard 时按 Cmd / Ctrl + Enter 触发批准。',
          en: 'The Resizable separator supports arrow keys and Shift 1% stepping; focusing a pending PlanCard allows Cmd/Ctrl+Enter approval.',
        },
      },
    ],
    components: ['resizable', 'conversation', 'reasoning-steps', 'plan-card', 'prompt-input', 'code-block', 'toast', 'button'],
    adoptedIn: [{ href: '#/assistant', label: { zh: '组件助手工作台', en: 'Component assistant' } }],
    related: ['destructive-confirmation', 'async-state-recovery', 'resource-browser'],
  },
];

export function findPattern(id: string) {
  return patternCatalog.find(pattern => pattern.id === id);
}

export function patternGroupLabel(id: PatternGroupId) {
  return patternGroups.find(group => group.id === id)!;
}
