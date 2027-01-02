import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Theme, type ThemeAccent, type ThemeDensity, type ThemeMode, type ThemeRadius } from './Theme';

export type ControlSize = 'sm' | 'md' | 'lg';

export interface RadishLocale {
  code: 'zh-CN' | 'en';
  common: {
    close: string;
    confirm: string;
    cancel: string;
    clear: string;
    loading: string;
    empty: string;
  };
  pagination: {
    nav: string;
    summary: (total: number) => string;
    pageSize: string;
    pageSizeOption: (size: number) => string;
    previous: string;
    next: string;
    page: (page: number) => string;
    position: (page: number, total: number) => string;
    jump: string;
    jumpUnit: string;
    jumpAction: string;
    jumpError: (total: number) => string;
  };
  toast: {
    region: string;
    close: string;
  };
  command: {
    label: string;
    placeholder: string;
    empty: string;
    dialogTitle: string;
    clearSearch: string;
  };
  combobox: {
    placeholder: string;
    searchPlaceholder: string;
    empty: string;
  };
  breadcrumb: {
    label: string;
  };
  popconfirm: {
    confirm: string;
    cancel: string;
  };
  password: {
    show: string;
    hide: string;
  };
  formList: {
    add: string;
    remove: (index: number) => string;
    moveUp: (index: number) => string;
    moveDown: (index: number) => string;
  };
  multiSelect: {
    placeholder: string;
    searchPlaceholder: string;
    empty: string;
    removeTag: (label: string) => string;
  };
  cascader: {
    placeholder: string;
    empty: string;
  };
  colorPicker: {
    label: string;
    hexLabel: string;
    hueLabel: string;
    saturationLabel: string;
    presetsLabel: string;
  };
  datePicker: {
    placeholder: string;
    startPlaceholder: string;
    endPlaceholder: string;
    today: string;
    prevYear: string;
    nextYear: string;
    prevMonth: string;
    nextMonth: string;
    prevDecade: string;
    nextDecade: string;
    selectMonth: string;
    selectYear: string;
    openCalendar: string;
  };
  timePicker: {
    placeholder: string;
    now: string;
    confirm: string;
    hour: string;
    minute: string;
    second: string;
  };
  tree: {
    searchPlaceholder: string;
    empty: string;
    expand: string;
    collapse: string;
  };
  dataTable: {
    selectAll: string;
    selectRow: string;
    expandRow: string;
    collapseRow: string;
    filter: string;
    resetFilter: string;
    applyFilter: string;
    columns: string;
    columnVisibility: string;
    resetColumns: string;
    empty: string;
  };
  transfer: {
    sourceTitle: string;
    targetTitle: string;
    searchPlaceholder: string;
    empty: string;
    moveRight: string;
    moveLeft: string;
    selectedCount: (selected: number, total: number) => string;
  };
  image: {
    preview: string;
    zoomIn: string;
    zoomOut: string;
    rotateLeft: string;
    rotateRight: string;
    reset: string;
    close: string;
  };
  typography: {
    copy: string;
    copied: string;
  };
  tabs: {
    add: string;
    remove: (label: string) => string;
  };
  codeBlock: {
    collapse: string;
    expandMore: (count: number) => string;
    diffStats: (added: number, removed: number) => string;
  };
  canvas: {
    stageLabel: string;
    railLabel: string;
    closePanel: string;
  };
  agent: {
    promptPlaceholder: string;
    promptLabel: string;
    promptSubmit: string;
    promptStop: string;
    promptCommandsLabel: string;
    conversationLabel: string;
    scrollToBottom: string;
    reasoningThinking: string;
    reasoningDone: string;
    reasoningRunning: (title: string) => string;
    reasoningFailed: (title: string) => string;
    planChecklist: string;
    planShowFewer: string;
    planMoreSteps: (count: number) => string;
    planShowDetails: string;
    planHideDetails: string;
    planApprove: string;
    planReject: string;
    planRetryStep: string;
    planRisk: {
      low: string;
      medium: string;
      high: string;
    };
    planStatus: {
      pending: string;
      approved: string;
      running: string;
      done: string;
      rejected: string;
    };
    toolArgs: string;
    toolResult: string;
    toolWaiting: string;
    toolFailed: string;
    toolRetry: string;
    toolCopyArgs: string;
    toolCopyResult: string;
    toolShowAll: (hiddenLines: number) => string;
    toolShowLess: string;
    toolGroupRunning: (count: number) => string;
    toolGroupDone: (count: number) => string;
    toolStatusRunning: (name: string) => string;
    toolStatusError: (name: string) => string;
    actionsToolbar: string;
    actionsCopy: string;
    actionsCopied: string;
    actionsRegenerate: string;
    actionsHelpful: string;
    actionsUnhelpful: string;
    actionsFeedbackPrompt: string;
    actionsPrevVersion: string;
    actionsNextVersion: string;
    actionsVersionLabel: (current: number, total: number) => string;
  };
}

export const zhCN: RadishLocale = {
  code: 'zh-CN',
  common: {
    close: '关闭',
    confirm: '确认',
    cancel: '取消',
    clear: '清除',
    loading: '加载中',
    empty: '暂无内容',
  },
  pagination: {
    nav: '分页',
    summary: total => `共 ${total} 项`,
    pageSize: '每页条数',
    pageSizeOption: size => `${size} 条/页`,
    previous: '上一页',
    next: '下一页',
    page: page => `第 ${page} 页`,
    position: (page, total) => `第 ${page} 页，共 ${total} 页`,
    jump: '前往',
    jumpUnit: '页',
    jumpAction: '跳转',
    jumpError: total => `请输入 1–${total} 之间的整数。`,
  },
  toast: {
    region: '通知',
    close: '关闭通知',
  },
  command: {
    label: '命令列表',
    placeholder: '输入命令或关键词…',
    empty: '没有匹配的命令',
    dialogTitle: '快捷命令',
    clearSearch: '清除搜索',
  },
  combobox: {
    placeholder: '请选择',
    searchPlaceholder: '搜索选项…',
    empty: '没有匹配的选项',
  },
  breadcrumb: {
    label: '面包屑导航',
  },
  popconfirm: {
    confirm: '确认',
    cancel: '取消',
  },
  password: {
    show: '显示密码',
    hide: '隐藏密码',
  },
  formList: {
    add: '添加一项',
    remove: index => `移除第 ${index + 1} 项`,
    moveUp: index => `上移第 ${index + 1} 项`,
    moveDown: index => `下移第 ${index + 1} 项`,
  },
  multiSelect: {
    placeholder: '请选择一项或多项',
    searchPlaceholder: '搜索选项…',
    empty: '没有匹配的选项',
    removeTag: label => `移除 ${label}`,
  },
  cascader: {
    placeholder: '请选择级联路径',
    empty: '暂无可选项',
  },
  colorPicker: {
    label: '选择颜色',
    hexLabel: 'HEX 色值',
    hueLabel: '色相',
    saturationLabel: '饱和度与明度',
    presetsLabel: '预设色板',
  },
  datePicker: {
    placeholder: '请选择日期',
    startPlaceholder: '开始日期',
    endPlaceholder: '结束日期',
    today: '今天',
    prevYear: '上一年',
    nextYear: '下一年',
    prevMonth: '上一月',
    nextMonth: '下一月',
    prevDecade: '上一十年',
    nextDecade: '下一十年',
    selectMonth: '选择月份',
    selectYear: '选择年份',
    openCalendar: '打开日历面板',
  },
  timePicker: {
    placeholder: '请选择时间',
    now: '此刻',
    confirm: '确定',
    hour: '时',
    minute: '分',
    second: '秒',
  },
  tree: {
    searchPlaceholder: '搜索节点…',
    empty: '暂无匹配节点',
    expand: '展开节点',
    collapse: '收起节点',
  },
  dataTable: {
    selectAll: '全选当前行',
    selectRow: '选择此行',
    expandRow: '展开行详情',
    collapseRow: '收起行详情',
    filter: '筛选此列',
    resetFilter: '重置',
    applyFilter: '确定',
    columns: '列设置',
    columnVisibility: '显示或隐藏列',
    resetColumns: '重置默认',
    empty: '暂无数据',
  },
  transfer: {
    sourceTitle: '待选列表',
    targetTitle: '已选列表',
    searchPlaceholder: '搜索条目…',
    empty: '暂无条目',
    moveRight: '移入右侧',
    moveLeft: '移回左侧',
    selectedCount: (selected, total) => selected > 0 ? `${selected} / ${total} 项` : `${total} 项`,
  },
  image: {
    preview: '预览大图',
    zoomIn: '放大',
    zoomOut: '缩小',
    rotateLeft: '逆时针旋转',
    rotateRight: '顺时针旋转',
    reset: '重置视图',
    close: '关闭预览',
  },
  typography: {
    copy: '复制文本',
    copied: '已复制',
  },
  tabs: {
    add: '新增标签页',
    remove: label => `关闭 ${label}`,
  },
  codeBlock: {
    collapse: '收起代码',
    expandMore: count => `展开其余 ${count} 行`,
    diffStats: (added, removed) => `新增 ${added} 行，删除 ${removed} 行`,
  },
  canvas: {
    stageLabel: '画布工作台',
    railLabel: '浮动工具轨',
    closePanel: '关闭面板',
  },
  agent: {
    promptPlaceholder: '输入指令或问题，输入 / 查看快捷命令…',
    promptLabel: '指令输入',
    promptSubmit: '发送指令',
    promptStop: '停止生成',
    promptCommandsLabel: '快捷命令',
    conversationLabel: '对话消息流',
    scrollToBottom: '回到底部',
    reasoningThinking: '正在分析…',
    reasoningDone: '已完成思考',
    reasoningRunning: title => `正在执行：${title}`,
    reasoningFailed: title => `步骤失败：${title}`,
    planChecklist: '执行步骤',
    planShowFewer: '收起步骤',
    planMoreSteps: count => `展开其余 ${count} 项`,
    planShowDetails: '查看详情',
    planHideDetails: '收起详情',
    planApprove: '批准执行',
    planReject: '取消',
    planRetryStep: '重试',
    planRisk: {
      low: '低风险',
      medium: '中风险',
      high: '高风险',
    },
    planStatus: {
      pending: '待确认',
      approved: '已批准',
      running: '执行中',
      done: '已完成',
      rejected: '已取消',
    },
    toolArgs: '输入参数',
    toolResult: '返回结果',
    toolWaiting: '等待返回结果…',
    toolFailed: '调用失败',
    toolRetry: '重试',
    toolCopyArgs: '复制参数',
    toolCopyResult: '复制结果',
    toolShowAll: hiddenLines => `展开其余 ${hiddenLines} 行`,
    toolShowLess: '收起',
    toolGroupRunning: count => `正在调用 ${count} 个工具…`,
    toolGroupDone: count => `已调用 ${count} 个工具`,
    toolStatusRunning: name => `正在调用工具：${name}`,
    toolStatusError: name => `工具调用失败：${name}`,
    actionsToolbar: '消息操作',
    actionsCopy: '复制内容',
    actionsCopied: '已复制',
    actionsRegenerate: '重新生成',
    actionsHelpful: '有帮助',
    actionsUnhelpful: '没有帮助',
    actionsFeedbackPrompt: '选择改进原因',
    actionsPrevVersion: '上一版本',
    actionsNextVersion: '下一版本',
    actionsVersionLabel: (current, total) => `第 ${current} 个版本，共 ${total} 个`,
  },
};

export const enUS: RadishLocale = {
  code: 'en',
  common: {
    close: 'Close',
    confirm: 'Confirm',
    cancel: 'Cancel',
    clear: 'Clear',
    loading: 'Loading',
    empty: 'No data',
  },
  pagination: {
    nav: 'Pagination',
    summary: total => `${total} items`,
    pageSize: 'Items per page',
    pageSizeOption: size => `${size} / page`,
    previous: 'Previous page',
    next: 'Next page',
    page: page => `Page ${page}`,
    position: (page, total) => `Page ${page} of ${total}`,
    jump: 'Go to',
    jumpUnit: '',
    jumpAction: 'Go',
    jumpError: total => `Enter an integer between 1 and ${total}.`,
  },
  toast: {
    region: 'Notifications',
    close: 'Dismiss notification',
  },
  command: {
    label: 'Command list',
    placeholder: 'Type a command or search…',
    empty: 'No matching commands',
    dialogTitle: 'Command palette',
    clearSearch: 'Clear search',
  },
  combobox: {
    placeholder: 'Select…',
    searchPlaceholder: 'Search options…',
    empty: 'No matching options',
  },
  breadcrumb: {
    label: 'Breadcrumb',
  },
  popconfirm: {
    confirm: 'Confirm',
    cancel: 'Cancel',
  },
  password: {
    show: 'Show password',
    hide: 'Hide password',
  },
  formList: {
    add: 'Add item',
    remove: index => `Remove item ${index + 1}`,
    moveUp: index => `Move item ${index + 1} up`,
    moveDown: index => `Move item ${index + 1} down`,
  },
  multiSelect: {
    placeholder: 'Select options',
    searchPlaceholder: 'Search options…',
    empty: 'No matching options',
    removeTag: label => `Remove ${label}`,
  },
  cascader: {
    placeholder: 'Select path',
    empty: 'No options available',
  },
  colorPicker: {
    label: 'Pick color',
    hexLabel: 'HEX color',
    hueLabel: 'Hue',
    saturationLabel: 'Saturation and brightness',
    presetsLabel: 'Preset swatches',
  },
  datePicker: {
    placeholder: 'Select date',
    startPlaceholder: 'Start date',
    endPlaceholder: 'End date',
    today: 'Today',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    prevDecade: 'Previous decade',
    nextDecade: 'Next decade',
    selectMonth: 'Select month',
    selectYear: 'Select year',
    openCalendar: 'Open calendar',
  },
  timePicker: {
    placeholder: 'Select time',
    now: 'Now',
    confirm: 'OK',
    hour: 'Hour',
    minute: 'Min',
    second: 'Sec',
  },
  tree: {
    searchPlaceholder: 'Search nodes…',
    empty: 'No matching nodes',
    expand: 'Expand node',
    collapse: 'Collapse node',
  },
  dataTable: {
    selectAll: 'Select all rows',
    selectRow: 'Select row',
    expandRow: 'Expand row',
    collapseRow: 'Collapse row',
    filter: 'Filter column',
    resetFilter: 'Reset',
    applyFilter: 'Apply',
    columns: 'Columns',
    columnVisibility: 'Toggle columns',
    resetColumns: 'Reset',
    empty: 'No data',
  },
  transfer: {
    sourceTitle: 'Available',
    targetTitle: 'Selected',
    searchPlaceholder: 'Search items…',
    empty: 'No items',
    moveRight: 'Move to selected',
    moveLeft: 'Move to available',
    selectedCount: (selected, total) => selected > 0 ? `${selected} / ${total}` : `${total} items`,
  },
  image: {
    preview: 'Preview image',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    rotateLeft: 'Rotate left',
    rotateRight: 'Rotate right',
    reset: 'Reset view',
    close: 'Close preview',
  },
  typography: {
    copy: 'Copy text',
    copied: 'Copied',
  },
  tabs: {
    add: 'Add tab',
    remove: label => `Close ${label}`,
  },
  codeBlock: {
    collapse: 'Collapse code',
    expandMore: count => `Show ${count} more lines`,
    diffStats: (added, removed) => `${added} additions, ${removed} deletions`,
  },
  canvas: {
    stageLabel: 'Canvas workbench',
    railLabel: 'Floating rail',
    closePanel: 'Close panel',
  },
  agent: {
    promptPlaceholder: 'Ask anything, / for commands…',
    promptLabel: 'Prompt input',
    promptSubmit: 'Send prompt',
    promptStop: 'Stop generating',
    promptCommandsLabel: 'Prompt commands',
    conversationLabel: 'Conversation',
    scrollToBottom: 'Back to latest',
    reasoningThinking: 'Reasoning…',
    reasoningDone: 'Thought process',
    reasoningRunning: title => `Running: ${title}`,
    reasoningFailed: title => `Step failed: ${title}`,
    planChecklist: 'Execution checklist',
    planShowFewer: 'Show fewer steps',
    planMoreSteps: count => `${count} more steps`,
    planShowDetails: 'View details',
    planHideDetails: 'Hide details',
    planApprove: 'Approve',
    planReject: 'Dismiss',
    planRetryStep: 'Retry',
    planRisk: {
      low: 'Low risk',
      medium: 'Medium risk',
      high: 'High risk',
    },
    planStatus: {
      pending: 'Awaiting approval',
      approved: 'Approved',
      running: 'Running',
      done: 'Completed',
      rejected: 'Dismissed',
    },
    toolArgs: 'Arguments',
    toolResult: 'Result',
    toolWaiting: 'Waiting for result…',
    toolFailed: 'Failed',
    toolRetry: 'Retry',
    toolCopyArgs: 'Copy arguments',
    toolCopyResult: 'Copy result',
    toolShowAll: hiddenLines => `Show ${hiddenLines} more lines`,
    toolShowLess: 'Show less',
    toolGroupRunning: count => `Running ${count} ${count === 1 ? 'tool' : 'tools'}…`,
    toolGroupDone: count => `Used ${count} ${count === 1 ? 'tool' : 'tools'}`,
    toolStatusRunning: name => `Running tool: ${name}`,
    toolStatusError: name => `Tool failed: ${name}`,
    actionsToolbar: 'Message actions',
    actionsCopy: 'Copy message',
    actionsCopied: 'Copied',
    actionsRegenerate: 'Regenerate',
    actionsHelpful: 'Helpful',
    actionsUnhelpful: 'Not helpful',
    actionsFeedbackPrompt: 'Select feedback reason',
    actionsPrevVersion: 'Previous version',
    actionsNextVersion: 'Next version',
    actionsVersionLabel: (current, total) => `Version ${current} of ${total}`,
  },
};

export interface RadishConfig {
  locale: RadishLocale;
  size: ControlSize;
}

const defaultConfig: RadishConfig = {
  locale: zhCN,
  size: 'md',
};

const ConfigContext = createContext<RadishConfig>(defaultConfig);

export function useRadishConfig(): RadishConfig {
  return useContext(ConfigContext);
}

export interface ConfigProviderProps {
  /** 组件库内置语言包；默认 zhCN，可选 enUS 或自定义对象。 */
  locale?: RadishLocale;
  /** 全局默认控件尺寸。 */
  size?: ControlSize;
  /** 可选亮暗主题；传入时自动创建作用域 Theme。 */
  theme?: ThemeMode;
  /** 可选主题色预设；传入时自动创建作用域 Theme。 */
  accent?: ThemeAccent;
  /** 可选全局圆角档位；传入时自动创建作用域 Theme。 */
  radius?: ThemeRadius;
  /** 可选控件与表格密度；传入时自动创建作用域 Theme。 */
  density?: ThemeDensity;
  /** 应用子树内容。 */
  children: ReactNode;
}

export function ConfigProvider({
  locale,
  size,
  theme,
  accent,
  radius,
  density,
  children,
}: ConfigProviderProps) {
  const parent = useContext(ConfigContext);
  const value = useMemo<RadishConfig>(() => ({
    locale: locale ?? parent.locale,
    size: size ?? parent.size,
  }), [locale, size, parent.locale, parent.size]);

  const hasThemeOverride = theme !== undefined || accent !== undefined || radius !== undefined || density !== undefined;
  const content = hasThemeOverride
    ? <Theme theme={theme} accent={accent} radius={radius} density={density}>{children}</Theme>
    : children;

  return <ConfigContext.Provider value={value}>{content}</ConfigContext.Provider>;
}
