import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  addMonths,
  buildMonthGrid,
  buildTimeStepList,
  daysInMonth,
  formatMonthYearHeader,
  formatTimeString,
  getMonthLabels,
  getRangeCellState,
  getWeekdayLabels,
  isDateDisabled,
  nearestStepValue,
  orderDateRange,
  pad2,
  parseIsoDate,
  parseManualDateInput,
  parseTimeString,
  resolveRangeBounds,
  stepCalendarGridDate,
  toIsoDate,
  todayIsoDate,
} from '../packages/react/src/dateUtils.ts';
import {
  buildDotMatrix,
  buildTickBars,
  clampHighlightRange,
} from '../packages/react/src/sparklineLogic.ts';
import {
  classifyDiffLine,
  parseCodeLines,
  resolveVisibleLines,
} from '../packages/react/src/codeBlockLogic.ts';
import {
  clampResizableSize,
  computePointerSize,
  normalizeResizableBounds,
  stepResizableSize,
} from '../packages/react/src/resizableLogic.ts';
import {
  clampStageInset,
  resolvePodTransitionPhase,
  resolveStageIdentityHidden,
} from '../packages/react/src/canvasLogic.ts';
import {
  computeRelativePlateBox,
  computeSlidingThumbGeometry,
} from '../packages/react/src/slidingLogic.ts';
import {
  clampMessageVersion,
  computeAutoTextareaHeight,
  filterPromptCommands,
  formatElapsedDuration,
  formatToolPayload,
  isNearScrollBottom,
  resolveReasoningAutoOpen,
  resolveToolCallAutoOpen,
  resolveVisiblePlanTasks,
  slicePayloadLines,
  stepPromptCommandIndex,
  summarizePlanTasks,
  summarizeToolCallStatuses,
} from '../packages/react/src/agentLogic.ts';
import {
  computeCascadeChecks,
  filterTreeNodes,
  flattenTreeLabels,
  flattenVisibleTreeRows,
  indexTree,
  removeTreeSelectKey,
  toggleTreeCheck,
  toTreeKeyArray,
} from '../packages/react/src/treeLogic.ts';
import {
  DEFAULT_COLOR_HEX,
  clampNumber,
  hexToHsv,
  hsvToHex,
  normalizeHex,
  stepHue,
  stepSaturationValue,
  syncHsvPreservingHue,
} from '../packages/react/src/colorLogic.ts';
import {
  areColumnKeyListsEqual,
  collectAllDataTableRows,
  computeDataTableSelection,
  defaultCompare,
  flattenDataTableRows,
  getFieldValue,
  getRecordKey,
  hasTreeRows,
  nextSortState,
  processDataTableRows,
  resolveDefaultVisibleColumnKeys,
  resolveVisibleColumns,
  toggleDataTableSelectAll,
  toggleDataTableSelectRow,
  toggleVisibleColumnKey,
  updateFilterMap,
} from '../packages/react/src/dataTableLogic.ts';
import {
  resolveFormControlState,
  resolveSelectionDisabled,
} from '../packages/react/src/formControlLogic.ts';
import {
  buildCascaderColumns,
  resolveInitialCascaderState,
  resolveOptionChain,
  stepCascaderKeyboard,
} from '../packages/react/src/cascaderLogic.ts';
import {
  addFormListItem,
  moveFormListItem,
  removeFormListItem,
  resolvePostRemoveFocusIndex,
} from '../packages/react/src/formListLogic.ts';
import {
  computeTransferPaneSelection,
  filterTransferItems,
  filterValidTransferKeys,
  moveTransferLeft,
  moveTransferRight,
  partitionTransferItems,
  toggleTransferPaneAll,
  toggleTransferPaneItem,
} from '../packages/react/src/transferLogic.ts';
import { readFileSync } from 'node:fs';
import { buildTokenArtifacts, contrastRatio, validateTokenContrast } from './generate-tokens.mjs';

// ---------------------------------------------------------------------------
// 1. Date & Time engine (dateUtils.ts)
// ---------------------------------------------------------------------------

test('dateUtils parses ISO dates with leap-year and century boundaries', () => {
  assert.equal(pad2(4), '04');
  assert.equal(pad2(12), '12');
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(2025, 2), 28);
  assert.equal(daysInMonth(2000, 2), 29);
  assert.equal(daysInMonth(1900, 2), 28);
  assert.equal(daysInMonth(2026, 4), 30);
  assert.equal(daysInMonth(2026, 12), 31);

  assert.deepEqual(parseIsoDate('2024-02-29'), { year: 2024, month: 2, day: 29 });
  assert.deepEqual(parseIsoDate(' 2026-12-26 '), { year: 2026, month: 12, day: 26 });
  assert.deepEqual(parseIsoDate('0050-02-28'), { year: 50, month: 2, day: 28 });

  for (const invalid of [null, undefined, '', '2025-02-29', '1900-02-29', '2026-00-10', '2026-13-01', '2026-04-31', '0000-01-01', '2026-1-5']) {
    assert.equal(parseIsoDate(invalid), null, `expected invalid: ${String(invalid)}`);
  }
  assert.equal(toIsoDate(50, 2, 5), '0050-02-05');
});

test('dateUtils steps days and months across leap and year boundaries', () => {
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2024-02-29', 1), '2024-03-01');
  assert.equal(addDays('2025-02-28', 1), '2025-03-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
  assert.equal(addDays('0050-02-28', 1), '0050-03-01');
  assert.equal(addDays('not-a-date', 1), todayIsoDate());

  assert.deepEqual(addMonths(2026, 12, 1), { year: 2027, month: 1 });
  assert.deepEqual(addMonths(2026, 1, -1), { year: 2025, month: 12 });
  assert.deepEqual(addMonths(2026, 3, -15), { year: 2024, month: 12 });
  assert.deepEqual(addMonths(2026, 6, 18), { year: 2027, month: 12 });
});

test('dateUtils builds 42-cell month grids for Sunday and Monday week starts', () => {
  // 2026-12-01 is Tuesday
  const mondayStart = buildMonthGrid(2026, 12, 1);
  assert.equal(mondayStart.length, 42);
  assert.equal(mondayStart[0].iso, '2026-11-30');
  assert.equal(mondayStart[0].outside, true);
  assert.equal(mondayStart[1].iso, '2026-12-01');
  assert.equal(mondayStart[1].outside, false);
  assert.equal(mondayStart.filter(cell => !cell.outside).length, 31);
  assert.equal(mondayStart[32].iso, '2027-01-01');
  assert.equal(mondayStart[32].outside, true);

  const sundayStart = buildMonthGrid(2026, 12, 0);
  assert.equal(sundayStart.length, 42);
  assert.equal(sundayStart[0].iso, '2026-11-29');
  assert.equal(sundayStart[2].iso, '2026-12-01');

  // Leap February 2024: 29 inside cells
  const feb2024 = buildMonthGrid(2024, 2, 1);
  assert.equal(feb2024.length, 42);
  assert.equal(feb2024.filter(cell => !cell.outside).length, 29);

  // Intl labels stay non-empty and rotate with weekStartsOn
  const zhMon = getWeekdayLabels('zh-CN', 1);
  const zhSun = getWeekdayLabels('zh-CN', 0);
  assert.equal(zhMon.length, 7);
  assert.equal(zhSun[0], zhMon[6]);
  assert.equal(getMonthLabels('en-US').length, 12);
  assert.ok(formatMonthYearHeader(2026, 12, 'zh-CN').includes('2026'));
});

test('dateUtils handles disabled bounds, range ordering, and cross-month outside cells', () => {
  assert.equal(isDateDisabled('2026-12-09', '2026-12-10', '2026-12-20'), true);
  assert.equal(isDateDisabled('2026-12-10', '2026-12-10', '2026-12-20'), false);
  assert.equal(isDateDisabled('2026-12-20', '2026-12-10', '2026-12-20'), false);
  assert.equal(isDateDisabled('2026-12-21', '2026-12-10', '2026-12-20'), true);
  assert.equal(isDateDisabled('2026-12-15', undefined, undefined, iso => iso.endsWith('-15')), true);

  assert.deepEqual(orderDateRange('2026-12-20', '2026-12-12'), ['2026-12-12', '2026-12-20']);
  assert.deepEqual(orderDateRange('2026-12-12', '2026-12-20'), ['2026-12-12', '2026-12-20']);
  assert.deepEqual(resolveRangeBounds('2026-12-20', '2026-12-12'), { start: '2026-12-12', end: '2026-12-20' });
  assert.deepEqual(resolveRangeBounds('2026-12-12', null), { start: '2026-12-12', end: null });

  // Inside cells report start/in-range/end accurately; outside trailing/leading cells never duplicate range endpoints
  assert.deepEqual(getRangeCellState('2026-12-28', false, '2026-12-28', '2027-01-03'), {
    isRangeStart: true, isRangeEnd: false, isInRange: false,
  });
  assert.deepEqual(getRangeCellState('2026-12-30', false, '2026-12-28', '2027-01-03'), {
    isRangeStart: false, isRangeEnd: false, isInRange: true,
  });
  assert.deepEqual(getRangeCellState('2027-01-03', false, '2026-12-28', '2027-01-03'), {
    isRangeStart: false, isRangeEnd: true, isInRange: false,
  });
  assert.deepEqual(getRangeCellState('2027-01-03', true, '2026-12-28', '2027-01-03'), {
    isRangeStart: false, isRangeEnd: false, isInRange: false,
  });
});

test('dateUtils parses/formats times and builds safe step lists', () => {
  assert.deepEqual(parseTimeString('00:00'), { hour: 0, minute: 0, second: 0 });
  assert.deepEqual(parseTimeString('23:59:59'), { hour: 23, minute: 59, second: 59 });
  assert.deepEqual(parseTimeString(' 09:30 '), { hour: 9, minute: 30, second: 0 });
  for (const invalid of [null, undefined, '', '24:00', '12:60', '12:00:60', '9:30', 'ab:cd']) {
    assert.equal(parseTimeString(invalid), null, `expected invalid time: ${String(invalid)}`);
  }
  assert.equal(formatTimeString(9, 5, 3, false), '09:05');
  assert.equal(formatTimeString(9, 5, 3, true), '09:05:03');

  assert.deepEqual(buildTimeStepList(24, 6), [0, 6, 12, 18]);
  assert.deepEqual(buildTimeStepList(60, 15), [0, 15, 30, 45]);
  assert.deepEqual(buildTimeStepList(4, 0), [0, 1, 2, 3]);
  assert.deepEqual(buildTimeStepList(4, -3), [0, 1, 2, 3]);
  assert.deepEqual(buildTimeStepList(4, Number.NaN), [0, 1, 2, 3]);
  assert.deepEqual(buildTimeStepList(4, Number.POSITIVE_INFINITY), [0, 1, 2, 3]);
  assert.deepEqual(buildTimeStepList(0, 1), []);

  assert.equal(nearestStepValue([0, 15, 30, 45], 22), 15);
  assert.equal(nearestStepValue([0, 15, 30, 45], 23), 30);
  assert.equal(nearestStepValue([0, 15, 30, 45], 59), 45);
  assert.equal(nearestStepValue([], 12), 0);
});

test('dateUtils steps calendar grid keyboard navigation across months, leap years, and week starts', () => {
  // 2026-12-26 is Saturday
  assert.equal(stepCalendarGridDate('2026-12-26', 'ArrowLeft', false, 1), '2026-12-25');
  assert.equal(stepCalendarGridDate('2026-12-26', 'ArrowRight', false, 1), '2026-12-27');
  assert.equal(stepCalendarGridDate('2026-12-26', 'ArrowUp', false, 1), '2026-12-19');
  assert.equal(stepCalendarGridDate('2026-12-26', 'ArrowDown', false, 1), '2027-01-02');
  // Monday week start: Sat 2026-12-26 -> Home Mon 2026-12-21, End Sun 2026-12-27
  assert.equal(stepCalendarGridDate('2026-12-26', 'Home', false, 1), '2026-12-21');
  assert.equal(stepCalendarGridDate('2026-12-26', 'End', false, 1), '2026-12-27');
  // Sunday week start: Sat 2026-12-26 -> Home Sun 2026-12-20, End Sat 2026-12-26
  assert.equal(stepCalendarGridDate('2026-12-26', 'Home', false, 0), '2026-12-20');
  assert.equal(stepCalendarGridDate('2026-12-26', 'End', false, 0), '2026-12-26');
  // Month-end clamping on PageDown & leap year clamping on Shift+PageDown
  assert.equal(stepCalendarGridDate('2025-01-31', 'PageDown', false, 1), '2025-02-28');
  assert.equal(stepCalendarGridDate('2024-01-31', 'PageDown', false, 1), '2024-02-29');
  assert.equal(stepCalendarGridDate('2024-02-29', 'PageDown', true, 1), '2025-02-28');
  assert.equal(stepCalendarGridDate('2024-03-31', 'PageUp', false, 1), '2024-02-29');
  assert.equal(stepCalendarGridDate('2026-12-26', 'Tab', false, 1), null);
  assert.equal(stepCalendarGridDate('invalid', 'ArrowRight', false, 1), null);
});

// ---------------------------------------------------------------------------
// 2. Tree & TreeSelect engine (treeLogic.ts)
// ---------------------------------------------------------------------------

const sampleTree = [
  {
    key: 'root',
    label: 'RadishUI',
    children: [
      {
        key: 'react',
        label: 'packages/react',
        children: [
          { key: 'tree', label: 'Tree.tsx' },
          { key: 'table', label: 'DataTable.tsx' },
          { key: 'locked', label: 'Locked.tsx', disabled: true },
        ],
      },
      {
        key: 'docs',
        label: 'apps/docs',
        children: [
          { key: 'roadmap', label: 'roadmap.md' },
        ],
      },
      {
        key: 'frozen-dir',
        label: 'archive',
        children: [
          { key: 'frozen-leaf', label: 'old.md', disabled: true },
        ],
      },
    ],
  },
];

test('treeLogic indexes tree metadata and computes cascade / half-checked / strictly checks', () => {
  const { map, allParentKeys } = indexTree(sampleTree);
  assert.deepEqual(allParentKeys, ['root', 'react', 'docs', 'frozen-dir']);
  assert.equal(map.get('tree')?.level, 3);
  assert.equal(map.get('tree')?.parentKey, 'react');
  // Disabled leaf `locked` is omitted from cascade targets
  assert.deepEqual(map.get('react')?.descendantKeys, ['tree', 'table']);

  // Partial check produces half-checked ancestors
  const partial = computeCascadeChecks(sampleTree, ['tree'], false);
  assert.deepEqual([...partial.checkedSet], ['tree']);
  assert.deepEqual([...partial.halfCheckedSet].sort(), ['react', 'root']);

  // Checking all enabled children of `react` checks `react` even when disabled sibling `locked` is unchecked
  const reactFull = computeCascadeChecks(sampleTree, ['tree', 'table'], false);
  assert.equal(reactFull.checkedSet.has('react'), true);
  assert.equal(reactFull.halfCheckedSet.has('react'), false);
  assert.equal(reactFull.halfCheckedSet.has('root'), true);

  // Disabled pre-checked leaf keeps parent half-checked when enabled siblings are unchecked
  const disabledChecked = computeCascadeChecks(sampleTree, ['locked'], false);
  assert.equal(disabledChecked.checkedSet.has('locked'), true);
  assert.equal(disabledChecked.checkedSet.has('react'), false);
  assert.equal(disabledChecked.halfCheckedSet.has('react'), true);
  assert.equal(disabledChecked.halfCheckedSet.has('root'), true);

  // Parent whose children are all disabled cannot become fully checked
  const frozenAttempt = computeCascadeChecks(sampleTree, ['frozen-dir'], false);
  assert.equal(frozenAttempt.checkedSet.has('frozen-dir'), false);

  // checkStrictly disables all cascading and leaves halfCheckedSet empty
  const strict = computeCascadeChecks(sampleTree, ['react'], true);
  assert.deepEqual([...strict.checkedSet], ['react']);
  assert.equal(strict.halfCheckedSet.size, 0);
});

test('treeLogic toggles checks, preserves disabled nodes, and cascades TreeSelect chip removal', () => {
  // Check parent -> cascades down to enabled descendants, skips disabled `locked`
  const checkedReact = toggleTreeCheck(sampleTree, [], 'react', true, false);
  assert.deepEqual(checkedReact.checkedKeys.sort(), ['react', 'table', 'tree']);
  assert.deepEqual(checkedReact.halfCheckedKeys, ['root']);

  // Uncheck parent when disabled leaf `locked` was pre-checked -> preserves `locked`, makes `react` half-checked
  const uncheckedWithLocked = toggleTreeCheck(sampleTree, ['react', 'tree', 'table', 'locked'], 'react', false, false);
  assert.deepEqual(uncheckedWithLocked.checkedKeys, ['locked']);
  assert.deepEqual(uncheckedWithLocked.halfCheckedKeys.sort(), ['react', 'root']);

  // Unchecking sole enabled child `roadmap` also removes parent `docs`
  const uncheckedSoleChild = toggleTreeCheck(sampleTree, ['docs', 'roadmap'], 'roadmap', false, false);
  assert.deepEqual(uncheckedSoleChild.checkedKeys, []);
  assert.deepEqual(uncheckedSoleChild.halfCheckedKeys, []);

  // Toggling a disabled node is a no-op
  const toggleDisabled = toggleTreeCheck(sampleTree, ['tree'], 'locked', true, false);
  assert.deepEqual(toggleDisabled.checkedKeys, ['tree']);

  // TreeSelect multiple chip removal: removing fully checked parent unchecks its subtree instead of reverting
  const afterParentChipRemove = removeTreeSelectKey(sampleTree, ['react', 'tree', 'table', 'docs', 'roadmap'], 'react');
  assert.deepEqual(afterParentChipRemove.sort(), ['docs', 'roadmap']);
  // Removing one child also clears its fully checked parent from selected keys
  const afterChildChipRemove = removeTreeSelectKey(sampleTree, ['react', 'tree', 'table'], 'tree');
  assert.deepEqual(afterChildChipRemove, ['table']);
  // Stale unknown key is removed safely
  assert.deepEqual(removeTreeSelectKey(sampleTree, ['tree', 'stale-key'], 'stale-key'), ['tree']);
});

test('treeLogic filters nodes with ancestor preservation, flattens visible rows, and normalizes keys', () => {
  const matchedLeaf = filterTreeNodes(sampleTree, 'datatable');
  assert.deepEqual([...matchedLeaf.autoExpand].sort(), ['react', 'root']);
  assert.equal(matchedLeaf.filtered.length, 1);
  assert.equal(matchedLeaf.filtered[0].children?.length, 1);
  assert.equal(matchedLeaf.filtered[0].children?.[0].children?.length, 1);
  assert.equal(matchedLeaf.filtered[0].children?.[0].children?.[0].key, 'table');

  // Matching parent preserves its full child list
  const matchedParent = filterTreeNodes(sampleTree, 'packages/react');
  assert.equal(matchedParent.filtered[0].children?.[0].children?.length, 3);

  const visible = flattenVisibleTreeRows(sampleTree, new Set(['root', 'docs']));
  assert.deepEqual(visible.map(row => `${row.node.key}@${row.level}`), [
    'root@1', 'react@2', 'docs@2', 'roadmap@3', 'frozen-dir@2',
  ]);

  const labels = flattenTreeLabels(sampleTree);
  assert.equal(labels.get('table'), 'DataTable.tsx');
  assert.deepEqual(toTreeKeyArray(null), []);
  assert.deepEqual(toTreeKeyArray(''), []);
  assert.deepEqual(toTreeKeyArray('tree'), ['tree']);
  assert.deepEqual(toTreeKeyArray(['tree', 'table']), ['tree', 'table']);
});

// ---------------------------------------------------------------------------
// 3. ColorPicker engine (colorLogic.ts)
// ---------------------------------------------------------------------------

test('colorLogic normalizes HEX and converts HSV <-> HEX across sectors and edge cases', () => {
  assert.equal(clampNumber(120, 0, 100), 100);
  assert.equal(clampNumber(-5, 0, 100), 0);
  assert.equal(clampNumber(Number.NaN, 0, 100), 0);

  assert.equal(normalizeHex('#f0c'), '#FF00CC');
  assert.equal(normalizeHex(' 16a34a '), '#16A34A');
  assert.equal(normalizeHex('abc'), '#AABBCC');
  for (const invalid of ['', '#', '#12', '#12345', '#1234567', '#GGGGGG']) {
    assert.equal(normalizeHex(invalid), null, `expected invalid hex: ${invalid}`);
  }

  // Primary / secondary / achromatic exact points
  assert.deepEqual(hexToHsv('#FF0000'), { h: 0, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#00FF00'), { h: 120, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#0000FF'), { h: 240, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#FFFF00'), { h: 60, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#00FFFF'), { h: 180, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#FF00FF'), { h: 300, s: 100, v: 100 });
  assert.deepEqual(hexToHsv('#000000'), { h: 0, s: 0, v: 0 });
  assert.deepEqual(hexToHsv('#FFFFFF'), { h: 0, s: 0, v: 100 });

  // Regression: near-360° red must wrap to 0 rather than overflowing aria-valuemax=359
  const nearRed = hexToHsv('#FF0001');
  assert.ok(nearRed.h >= 0 && nearRed.h <= 359, `hue out of bounds: ${nearRed.h}`);
  assert.equal(nearRed.h, 0);

  assert.equal(normalizeHex('bad'), '#BBAADD');
  // Invalid hex falls back to DEFAULT_COLOR_HEX
  assert.deepEqual(hexToHsv('not-a-color'), hexToHsv(DEFAULT_COLOR_HEX));

  // All 6 hue sectors + wraparound + non-finite guard
  assert.equal(hsvToHex({ h: 0, s: 100, v: 100 }), '#FF0000');
  assert.equal(hsvToHex({ h: 60, s: 100, v: 100 }), '#FFFF00');
  assert.equal(hsvToHex({ h: 120, s: 100, v: 100 }), '#00FF00');
  assert.equal(hsvToHex({ h: 180, s: 100, v: 100 }), '#00FFFF');
  assert.equal(hsvToHex({ h: 240, s: 100, v: 100 }), '#0000FF');
  assert.equal(hsvToHex({ h: 300, s: 100, v: 100 }), '#FF00FF');
  assert.equal(hsvToHex({ h: -60, s: 100, v: 100 }), '#FF00FF');
  assert.equal(hsvToHex({ h: 420, s: 100, v: 100 }), '#FFFF00');
  assert.equal(hsvToHex({ h: Number.NaN, s: Number.NaN, v: Number.NaN }), '#000000');

  // Preserving hue on black/white transitions
  assert.deepEqual(syncHsvPreservingHue({ h: 210, s: 80, v: 90 }, '#FFFFFF'), { h: 210, s: 0, v: 100 });
  assert.deepEqual(syncHsvPreservingHue({ h: 210, s: 80, v: 90 }, '#000000'), { h: 210, s: 0, v: 0 });
  assert.equal(syncHsvPreservingHue({ h: 210, s: 80, v: 90 }, '#00FF00').h, 120);

  // Keyboard stepping
  assert.deepEqual(stepSaturationValue({ h: 140, s: 50, v: 50 }, 'ArrowRight', false), { h: 140, s: 55, v: 50 });
  assert.deepEqual(stepSaturationValue({ h: 140, s: 99, v: 50 }, 'ArrowRight', true), { h: 140, s: 100, v: 50 });
  assert.deepEqual(stepSaturationValue({ h: 140, s: 50, v: 2 }, 'ArrowDown', false), { h: 140, s: 50, v: 0 });
  assert.equal(stepSaturationValue({ h: 140, s: 50, v: 50 }, 'Enter', false), null);

  assert.deepEqual(stepHue({ h: 355, s: 100, v: 100 }, 'ArrowRight', false), { h: 5, s: 100, v: 100 });
  assert.deepEqual(stepHue({ h: 3, s: 100, v: 100 }, 'ArrowLeft', false), { h: 353, s: 100, v: 100 });
  assert.deepEqual(stepHue({ h: 120, s: 100, v: 100 }, 'Home', false), { h: 0, s: 100, v: 100 });
  assert.deepEqual(stepHue({ h: 120, s: 100, v: 100 }, 'End', false), { h: 359, s: 100, v: 100 });
});

// ---------------------------------------------------------------------------
// 4. DataTable engine (dataTableLogic.ts)
// ---------------------------------------------------------------------------

const sampleRows = [
  {
    id: 'core',
    name: '核心控件',
    tier: 'core',
    count: 18,
    children: [
      { id: 'core-btn', name: 'Button', tier: 'core', count: 1 },
      { id: 'core-input', name: 'Input', tier: 'core', count: 2 },
    ],
  },
  { id: 'picker', name: '日期选择', tier: 'extra', count: 4 },
  { id: 'table', name: '数据引擎', tier: 'core', count: 12, locked: true },
];

const sampleColumns = [
  { key: 'name', dataIndex: 'name' },
  { key: 'tier', dataIndex: 'tier' },
  { key: 'count', dataIndex: 'count' },
];

test('dataTableLogic sorts, filters, and handles missing / NaN values without mutating source', () => {
  assert.equal(getRecordKey(sampleRows[0], 'id'), 'core');
  assert.equal(getRecordKey(sampleRows[0], row => `k:${row.id}`), 'k:core');
  assert.equal(getFieldValue(sampleRows[0], 'count'), 18);
  assert.equal(getFieldValue(sampleRows[0], undefined), undefined);
  assert.equal(hasTreeRows(sampleRows, 'children'), true);
  assert.equal(hasTreeRows(sampleRows, 'subRows'), false);

  assert.equal(defaultCompare(null, 5), -1);
  assert.equal(defaultCompare(5, undefined), 1);
  assert.equal(defaultCompare(Number.NaN, 5), -1);
  assert.equal(defaultCompare(Number.NaN, null), 0);
  assert.ok(defaultCompare(4, 18) < 0);

  let sort = { key: '', direction: 'none' };
  sort = nextSortState(sort, 'count');
  assert.deepEqual(sort, { key: 'count', direction: 'asc' });
  sort = nextSortState(sort, 'count');
  assert.deepEqual(sort, { key: 'count', direction: 'desc' });
  sort = nextSortState(sort, 'count');
  assert.deepEqual(sort, { key: '', direction: 'none' });
  assert.deepEqual(nextSortState({ key: 'count', direction: 'desc' }, 'name'), { key: 'name', direction: 'asc' });

  const filteredAndSorted = processDataTableRows(
    sampleRows,
    sampleColumns,
    { tier: ['core'] },
    { key: 'count', direction: 'asc' },
  );
  assert.deepEqual(filteredAndSorted.map(row => row.id), ['table', 'core']);
  // Original order untouched
  assert.deepEqual(sampleRows.map(row => row.id), ['core', 'picker', 'table']);

  // Custom onFilter and custom sorter
  const customCols = [
    {
      key: 'count',
      dataIndex: 'count',
      onFilter: (val, rec) => (val === 'large' ? rec.count >= 10 : rec.count < 10),
      sorter: (a, b) => b.count - a.count,
    },
  ];
  const customOut = processDataTableRows(sampleRows, customCols, { count: ['large'] }, { key: 'count', direction: 'asc' });
  assert.deepEqual(customOut.map(row => row.id), ['core', 'table']);

  // Manual server-side mode preserves input row order and skips local filtering/sorting
  const manualOut = processDataTableRows(
    sampleRows,
    sampleColumns,
    { tier: ['core'] },
    { key: 'count', direction: 'asc' },
    true,
  );
  assert.deepEqual(manualOut.map(row => row.id), ['core', 'picker', 'table']);
  assert.notEqual(manualOut, sampleRows);

  // Controlled filter map updates normalize duplicates and drop cleared keys cleanly
  const filtersStep1 = updateFilterMap({}, 'tier', ['core', 'core']);
  assert.deepEqual(filtersStep1, { tier: ['core'] });
  const filtersStep2 = updateFilterMap(filtersStep1, 'status', ['ready']);
  assert.deepEqual(filtersStep2, { tier: ['core'], status: ['ready'] });
  const filtersStep3 = updateFilterMap(filtersStep2, 'tier', []);
  assert.deepEqual(filtersStep3, { status: ['ready'] });
  assert.equal('tier' in filtersStep3, false);
});

test('dataTableLogic flattens tree rows and preserves disabled/hidden selections cleanly', () => {
  const collapsed = flattenDataTableRows(sampleRows, 'id', 'children', []);
  assert.deepEqual(collapsed.map(item => `${item.key}@${item.level}`), ['core@0', 'picker@0', 'table@0']);

  const expanded = flattenDataTableRows(sampleRows, 'id', 'children', ['core']);
  assert.deepEqual(expanded.map(item => `${item.key}@${item.level}`), [
    'core@0', 'core-btn@1', 'core-input@1', 'picker@0', 'table@0',
  ]);

  const allRecords = collectAllDataTableRows(sampleRows, 'id', 'children');
  assert.equal(allRecords.size, 5);

  const isDisabled = row => Boolean(row.locked);

  // Header checkbox state ignores disabled rows
  assert.equal(computeDataTableSelection(collapsed, [], isDisabled).headerCheckState, false);
  assert.equal(computeDataTableSelection(collapsed, ['core'], isDisabled).headerCheckState, 'indeterminate');
  assert.equal(computeDataTableSelection(collapsed, ['core', 'picker'], isDisabled).headerCheckState, true);

  // Regression: SelectAll in a filtered view preserves hidden & disabled selections and returns matching records
  const coreOnly = flattenDataTableRows(
    processDataTableRows(sampleRows, sampleColumns, { tier: ['core'] }, { key: '', direction: 'none' }),
    'id',
    'children',
    [],
  );
  const afterSelectAll = toggleDataTableSelectAll(allRecords, coreOnly, ['picker', 'table'], true, isDisabled);
  assert.deepEqual(afterSelectAll.keys.sort(), ['core', 'picker', 'table']);
  assert.equal(afterSelectAll.rows.length, 3);

  // DeselectAll in filtered view unchecks visible enabled `core`, keeps hidden `picker` and disabled `table`
  const afterDeselectAll = toggleDataTableSelectAll(allRecords, coreOnly, afterSelectAll.keys, false, isDisabled);
  assert.deepEqual(afterDeselectAll.keys.sort(), ['picker', 'table']);
  assert.deepEqual(afterDeselectAll.rows.map(row => row.id).sort(), ['picker', 'table']);

  // Single row toggle keeps hidden child records in `rows` synchronized with `keys`
  const afterToggleOne = toggleDataTableSelectRow(allRecords, ['core-btn'], 'picker', true);
  assert.deepEqual(afterToggleOne.keys, ['core-btn', 'picker']);
  assert.deepEqual(afterToggleOne.rows.map(row => row.id), ['core-btn', 'picker']);
  const duplicateAdd = toggleDataTableSelectRow(allRecords, ['picker'], 'picker', true);
  assert.deepEqual(duplicateAdd.keys, ['picker']);
});

// ---------------------------------------------------------------------------
// 5. Cascader engine (cascaderLogic.ts)
// ---------------------------------------------------------------------------

const sampleCascader = [
  { value: 'disabled-region', label: '禁用大区', disabled: true },
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'disabled-city', label: '维护中', disabled: true },
      {
        value: 'shanghai',
        label: '上海',
        children: [
          { value: 'pudong', label: '浦东' },
          { value: 'xuhui', label: '徐汇' },
        ],
      },
    ],
  },
  {
    value: 'north',
    label: '华北',
    children: [
      { value: 'beijing', label: '北京', disabled: true },
    ],
  },
];

test('cascaderLogic resolves paths, clamps stale controlled paths, and steps keyboard navigation', () => {
  assert.deepEqual(
    resolveOptionChain(sampleCascader, ['east', 'shanghai', 'pudong']).map(o => o.label),
    ['华东', '上海', '浦东'],
  );
  assert.deepEqual(
    resolveOptionChain(sampleCascader, ['east', 'unknown', 'pudong']).map(o => o.value),
    ['east'],
  );

  const cols = buildCascaderColumns(sampleCascader, ['east', 'shanghai']);
  assert.equal(cols.length, 3);
  assert.deepEqual(cols[2].map(o => o.value), ['pudong', 'xuhui']);

  // Initial state skips leading disabled option
  assert.deepEqual(resolveInitialCascaderState(sampleCascader, []), { activePath: ['east'], focusColumn: 0 });
  // Regression: completely stale controlled path never puts focusColumn out of bounds
  assert.deepEqual(resolveInitialCascaderState(sampleCascader, ['stale', 'x', 'y']), { activePath: ['east'], focusColumn: 0 });
  // Partially valid controlled path trims to valid prefix and focuses last valid level
  assert.deepEqual(resolveInitialCascaderState(sampleCascader, ['east', 'stale', 'z']), { activePath: ['east'], focusColumn: 0 });

  // ArrowDown skips disabled root and wraps
  const col1 = buildCascaderColumns(sampleCascader, ['east']);
  assert.deepEqual(stepCascaderKeyboard(col1, ['east'], 0, 'ArrowDown'), { activePath: ['north'], focusColumn: 0 });
  assert.deepEqual(stepCascaderKeyboard(col1, ['north'], 0, 'ArrowDown'), { activePath: ['east'], focusColumn: 0 });
  // ArrowRight enters first non-disabled child (`shanghai`, skipping `disabled-city`)
  assert.deepEqual(stepCascaderKeyboard(col1, ['east'], 0, 'ArrowRight'), { activePath: ['east', 'shanghai'], focusColumn: 1 });
  // ArrowRight when all children are disabled returns null
  const northCols = buildCascaderColumns(sampleCascader, ['north']);
  assert.equal(stepCascaderKeyboard(northCols, ['north'], 0, 'ArrowRight'), null);
  // ArrowLeft pops back to parent column, and returns null on column 0
  assert.deepEqual(stepCascaderKeyboard(cols, ['east', 'shanghai'], 1, 'ArrowLeft'), { activePath: ['east'], focusColumn: 0 });
  assert.equal(stepCascaderKeyboard(col1, ['east'], 0, 'ArrowLeft'), null);
});

// ---------------------------------------------------------------------------
// 6. FormList engine (formListLogic.ts)
// ---------------------------------------------------------------------------

test('formListLogic enforces min/max bounds, index insertions, moves, and focus recovery', () => {
  const base = ['a', 'b'];
  assert.deepEqual(addFormListItem(base, 'c'), ['a', 'b', 'c']);
  assert.deepEqual(addFormListItem(base, 'z', { index: 0 }), ['z', 'a', 'b']);
  assert.deepEqual(addFormListItem(base, 'm', { index: 1 }), ['a', 'm', 'b']);
  assert.deepEqual(addFormListItem(base, 'tail', { index: -1 }), ['a', 'b', 'tail']);
  assert.equal(addFormListItem(base, 'blocked', { maxItems: 2 }), null);
  assert.equal(addFormListItem([], 'blocked', { maxItems: 0 }), null);
  assert.deepEqual(base, ['a', 'b']);

  assert.deepEqual(removeFormListItem(base, 0), ['b']);
  assert.equal(removeFormListItem(base, 0, { minItems: 2 }), null);
  assert.equal(removeFormListItem(base, -1), null);
  assert.equal(removeFormListItem(base, 2), null);

  assert.deepEqual(moveFormListItem(['a', 'b', 'c'], 0, 2), ['b', 'c', 'a']);
  assert.deepEqual(moveFormListItem(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.equal(moveFormListItem(['a', 'b'], 1, 1), null);
  assert.equal(moveFormListItem(['a', 'b'], -1, 0), null);
  assert.equal(moveFormListItem(['a', 'b'], 0, 5), null);

  assert.equal(resolvePostRemoveFocusIndex(1, 3), 1);
  assert.equal(resolvePostRemoveFocusIndex(2, 2), 1);
  assert.equal(resolvePostRemoveFocusIndex(0, 0), -1);
});

// ---------------------------------------------------------------------------
// 7. Transfer engine (transferLogic.ts)
// ---------------------------------------------------------------------------

const sampleTransfer = [
  { key: 'tokens', label: 'Design Tokens', description: 'Semantic palette' },
  { key: 'forms', label: 'Form Controls', description: 'Inputs and selects' },
  { key: 'dates', label: 'Date Pickers', description: 'Calendar engine' },
  { key: 'legacy', label: 'Legacy Widget', disabled: true },
];

test('transferLogic partitions, filters, preserves hidden checks on toggleAll, and moves cleanly', () => {
  const { sourceItems, targetItems } = partitionTransferItems(sampleTransfer, ['tokens']);
  assert.deepEqual(sourceItems.map(i => i.key), ['forms', 'dates', 'legacy']);
  assert.deepEqual(targetItems.map(i => i.key), ['tokens']);

  assert.deepEqual(filterTransferItems(sourceItems, 'calendar').map(i => i.key), ['dates']);
  assert.deepEqual(filterTransferItems(sourceItems, '').length, 3);

  // Disabled & duplicate keys are stripped
  assert.deepEqual(filterValidTransferKeys(sourceItems, ['forms', 'forms', 'legacy', 'tokens']), ['forms']);

  // Filtered toggleAll only touches visible enabled items, keeping hidden selections intact
  const filteredOnlyDates = filterTransferItems(sourceItems, 'calendar');
  assert.deepEqual(toggleTransferPaneAll(filteredOnlyDates, ['forms'], true, false), ['forms', 'dates']);
  assert.deepEqual(toggleTransferPaneAll(filteredOnlyDates, ['forms', 'dates'], false, false), ['forms']);
  assert.deepEqual(toggleTransferPaneAll(sourceItems, [], true, true), []);

  const paneSel = computeTransferPaneSelection(sourceItems, ['forms'], false);
  assert.equal(paneSel.allChecked, false);
  assert.equal(paneSel.indeterminate, true);
  assert.equal(paneSel.checkedInEnabled, 1);

  const paneAll = computeTransferPaneSelection(sourceItems, ['forms', 'dates'], false);
  assert.equal(paneAll.allChecked, true);
  assert.equal(paneAll.indeterminate, false);

  // toggleTransferPaneItem never inserts duplicates
  assert.deepEqual(toggleTransferPaneItem(['forms'], 'forms', true), ['forms']);
  assert.deepEqual(toggleTransferPaneItem(['forms'], 'dates', true), ['forms', 'dates']);
  assert.deepEqual(toggleTransferPaneItem(['forms', 'dates'], 'forms', false), ['dates']);

  // Move right deduplicates and move left preserves order
  assert.deepEqual(moveTransferRight(['tokens'], ['tokens', 'dates']), {
    nextTargetKeys: ['tokens', 'dates'],
    moveKeys: ['dates'],
  });
  assert.deepEqual(moveTransferLeft(['tokens', 'forms', 'dates'], ['forms']), {
    nextTargetKeys: ['tokens', 'dates'],
    moveKeys: ['forms'],
  });
});

// ---------------------------------------------------------------------------
// 8. Token WCAG 2.1 contrast gate (generate-tokens.mjs)
// ---------------------------------------------------------------------------

test('generate-tokens enforces WCAG 2.1 contrast ratios across all themes and accents', () => {
  assert.ok(contrastRatio('#000000', '#FFFFFF') > 20.9);
  assert.equal(contrastRatio('#777777', '#777777'), 1);

  const tokenSource = JSON.parse(readFileSync(new URL('../packages/tokens/src/tokens.json', import.meta.url), 'utf8'));
  assert.equal(validateTokenContrast(tokenSource), 272);

  const degraded = structuredClone(tokenSource);
  degraded.accents.cobalt.light['text-action'] = '#9BB8EC';
  assert.throws(() => validateTokenContrast(degraded), /light\/cobalt text-action on bg-surface/);

  const { files, contrastCount } = buildTokenArtifacts(tokenSource);
  assert.equal(contrastCount, 272);
  assert.match(files['tailwind.css'], /@theme \{[\s\S]*--color-rd-action-primary: var\(--rd-action-primary\);/);
  const dtcg = JSON.parse(files['tokens.dtcg.json']);
  assert.equal(dtcg.light['action-primary'].$type, 'color');
  assert.equal(dtcg.light['action-primary'].$value, '#157A5B');
  assert.equal(dtcg.shared['motion-base'].$type, 'duration');
  assert.match(files['index.js'], /export const tokenVars = Object\.freeze/);
  assert.match(files['index.d.ts'], /export type AccentPresetName =/);
});

// ---------------------------------------------------------------------------
// 9. Form control propagation, DataTable column visibility & manual date input
// ---------------------------------------------------------------------------

test('formControlLogic resolves Form disabled/readOnly inheritance with explicit child precedence', () => {
  assert.deepEqual(resolveFormControlState({}, undefined), { disabled: false, readOnly: false, locked: false });
  assert.deepEqual(resolveFormControlState({}, { disabled: true }), { disabled: true, readOnly: false, locked: true });
  assert.deepEqual(resolveFormControlState({}, { readOnly: true }), { disabled: false, readOnly: true, locked: true });
  // Explicit child false overrides ancestor Form true
  assert.deepEqual(resolveFormControlState({ disabled: false }, { disabled: true }), { disabled: false, readOnly: false, locked: false });
  assert.deepEqual(resolveFormControlState({ readOnly: false }, { readOnly: true }), { disabled: false, readOnly: false, locked: false });
  assert.deepEqual(resolveFormControlState({ disabled: true }, { disabled: false }), { disabled: true, readOnly: false, locked: true });

  // Selection controls lock under either Form disabled or Form readOnly unless explicitly overridden
  assert.equal(resolveSelectionDisabled(undefined, undefined), false);
  assert.equal(resolveSelectionDisabled(undefined, { disabled: true }), true);
  assert.equal(resolveSelectionDisabled(undefined, { readOnly: true }), true);
  assert.equal(resolveSelectionDisabled(false, { disabled: true, readOnly: true }), false);
  assert.equal(resolveSelectionDisabled(true, { disabled: false }), true);
});

test('dataTableLogic manages column visibility, hideable locks, defaultHidden, and last-column guard', () => {
  const cols = [
    { key: 'name', hideable: false },
    { key: 'layer' },
    { key: 'count' },
    { key: 'note', defaultHidden: true },
  ];
  assert.deepEqual(resolveDefaultVisibleColumnKeys(cols), ['name', 'layer', 'count']);
  // If every column is defaultHidden, falls back to keeping first column
  assert.deepEqual(resolveDefaultVisibleColumnKeys([{ key: 'a', defaultHidden: true }, { key: 'b', defaultHidden: true }]), ['a']);

  // resolveVisibleColumns preserves original column order and keeps hideable:false columns
  assert.deepEqual(resolveVisibleColumns(cols, ['count', 'note']).map(c => c.key), ['name', 'count', 'note']);
  assert.deepEqual(resolveVisibleColumns(cols, []).map(c => c.key), ['name']);

  // Cannot hide hideable:false column
  assert.deepEqual(toggleVisibleColumnKey(cols, ['name', 'layer'], 'name', false), ['name', 'layer']);
  // Can hide regular column and show hidden column in original order
  assert.deepEqual(toggleVisibleColumnKey(cols, ['name', 'layer'], 'layer', false), ['name']);
  assert.deepEqual(toggleVisibleColumnKey(cols, ['name'], 'note', true), ['name', 'note']);

  // Cannot hide the last remaining column even when hideable
  const allHideable = [{ key: 'a' }, { key: 'b' }];
  assert.deepEqual(toggleVisibleColumnKey(allHideable, ['a'], 'a', false), ['a']);
  assert.deepEqual(toggleVisibleColumnKey(allHideable, ['a', 'b'], 'a', false), ['b']);

  assert.equal(areColumnKeyListsEqual(['name', 'layer'], ['name', 'layer']), true);
  assert.equal(areColumnKeyListsEqual(['name', 'layer'], ['layer', 'name']), false);
});

test('parseManualDateInput normalizes flexible date inputs and rejects impossible dates', () => {
  assert.equal(parseManualDateInput('2026-12-31'), '2026-12-31');
  assert.equal(parseManualDateInput(' 2026/1/5 '), '2026-01-05');
  assert.equal(parseManualDateInput('2026.9.8'), '2026-09-08');
  assert.equal(parseManualDateInput('20261231'), '2026-12-31');
  assert.equal(parseManualDateInput('2024-02-29'), '2024-02-29');
  // Reject non-leap Feb 29, out-of-range months/days, and malformed strings
  assert.equal(parseManualDateInput('2026-02-29'), null);
  assert.equal(parseManualDateInput('2026-04-31'), null);
  assert.equal(parseManualDateInput('2026-13-01'), null);
  assert.equal(parseManualDateInput('2026-00-10'), null);
  assert.equal(parseManualDateInput('not-a-date'), null);
  assert.equal(parseManualDateInput(''), null);
  assert.equal(parseManualDateInput(null), null);
});

test('sparklineLogic computes tick bars, dot matrix, and clamped highlight ranges safely', () => {
  assert.deepEqual(clampHighlightRange(10, [8, 3]), [3, 8]);
  assert.deepEqual(clampHighlightRange(5, [-2, 99]), [0, 4]);
  assert.equal(clampHighlightRange(0, [0, 1]), null);
  assert.equal(clampHighlightRange(5, undefined), null);

  const ticks = buildTickBars([0, 10, 20, -5, Number.NaN], 40, [1, 2]);
  assert.equal(ticks.height, 40);
  assert.equal(ticks.bars.length, 5);
  assert.deepEqual(ticks.bars.map(bar => bar.active), [false, true, true, false, false]);
  assert.equal(ticks.bars[2].y2, 0); // peak reaches full height
  assert.equal(ticks.bars[3].value, 0); // negative sanitized to 0
  assert.equal(ticks.bars[4].value, 0); // NaN sanitized to 0

  const matrix = buildDotMatrix([0, 5, 10], 5, [2, 2]);
  assert.equal(matrix.height, 35);
  // index 0 -> 0 dots, index 1 -> 3 dots (inactive), index 2 -> 5 dots (active)
  assert.equal(matrix.dots.filter(dot => dot.active).length, 5);
  assert.equal(matrix.dots.filter(dot => !dot.active).length, 3);
});

test('codeBlockLogic parses diff lines, headers, highlights, and collapsible slices safely', () => {
  assert.equal(classifyDiffLine('+added'), 'add');
  assert.equal(classifyDiffLine('-removed'), 'remove');
  assert.equal(classifyDiffLine('+++ b/file.ts'), 'context');
  assert.equal(classifyDiffLine('--- a/file.ts'), 'context');
  assert.equal(classifyDiffLine(' context'), 'context');

  const parsed = parseCodeLines('--- a/x.ts\r\n+++ b/x.ts\r\n-old\r\n+new1\r\n+new2\r\n', true, [4]);
  assert.equal(parsed.lines.length, 5);
  assert.equal(parsed.added, 2);
  assert.equal(parsed.removed, 1);
  assert.equal(parsed.lines[3].highlighted, true);
  assert.equal(parsed.lines[3].diffKind, 'add');

  const collapsed = resolveVisibleLines(parsed.lines, 3, false);
  assert.equal(collapsed.collapsible, true);
  assert.equal(collapsed.hiddenCount, 2);
  assert.equal(collapsed.visibleLines.length, 3);
  const expanded = resolveVisibleLines(parsed.lines, 3, true);
  assert.equal(expanded.visibleLines.length, 5);
});

test('resizableLogic clamps bounds, maps pointer coordinates, and steps keyboard shortcuts', () => {
  assert.deepEqual(normalizeResizableBounds(75, 25), { min: 25, max: 75 });
  assert.equal(clampResizableSize(120, 20, 80), 80);
  assert.equal(clampResizableSize(10, 20, 80), 20);
  assert.equal(computePointerSize(250, 100, 400, 20, 80), 37.5);
  assert.equal(computePointerSize(100, 100, 0, 20, 80), 50);

  assert.equal(stepResizableSize({ current: 40, key: 'ArrowRight', orientation: 'horizontal', step: 5 }), 45);
  assert.equal(stepResizableSize({ current: 40, key: 'ArrowLeft', orientation: 'horizontal', step: 5, shiftKey: true }), 39);
  assert.equal(stepResizableSize({ current: 40, key: 'ArrowDown', orientation: 'vertical', step: 10 }), 50);
  assert.equal(stepResizableSize({ current: 40, key: 'ArrowUp', orientation: 'horizontal', step: 5 }), null);
  assert.equal(stepResizableSize({ current: 40, key: 'Home', orientation: 'horizontal', step: 5, minSize: 25 }), 25);
  assert.equal(stepResizableSize({ current: 40, key: 'End', orientation: 'horizontal', step: 5, maxSize: 75 }), 75);
  assert.equal(stepResizableSize({ current: 65, key: 'Enter', orientation: 'horizontal', step: 5, defaultSize: 42 }), 42);
});

test('agentLogic filters slash commands, detects scroll pinning, and summarizes plan tasks', () => {
  const cmds = [
    { id: '/find', label: '/find', description: '检索组件' },
    { id: '/theme', label: '/theme', description: '切换主题' },
  ];
  assert.equal(filterPromptCommands(cmds, 'hello').active, false);
  assert.equal(filterPromptCommands(cmds, '/find table').active, false);
  assert.equal(filterPromptCommands(cmds, '/').items.length, 2);
  assert.deepEqual(filterPromptCommands(cmds, '/th').items.map(item => item.id), ['/theme']);

  assert.equal(isNearScrollBottom(0, 200, 180), true);
  assert.equal(isNearScrollBottom(370, 200, 600, 32), true);
  assert.equal(isNearScrollBottom(100, 200, 600, 32), false);

  const summary = summarizePlanTasks([{ status: 'done' }, { status: 'running' }, { status: 'error' }, { status: 'todo' }]);
  assert.deepEqual(summary, { total: 4, done: 1, running: 1, error: 1 });
  const folded = resolveVisiblePlanTasks([1, 2, 3, 4, 5], 3, false);
  assert.equal(folded.collapsible, true);
  assert.equal(folded.hiddenCount, 2);
  assert.deepEqual(folded.visible, [1, 2, 3]);
  assert.deepEqual(resolveVisiblePlanTasks([1, 2, 3, 4, 5], 3, true).visible, [1, 2, 3, 4, 5]);

  // Slash command keyboard stepping (ArrowDown/ArrowUp/Home/End)
  assert.equal(stepPromptCommandIndex(0, 3, 'ArrowDown'), 1);
  assert.equal(stepPromptCommandIndex(2, 3, 'ArrowDown'), 0);
  assert.equal(stepPromptCommandIndex(0, 3, 'ArrowUp'), 2);
  assert.equal(stepPromptCommandIndex(1, 3, 'Home'), 0);
  assert.equal(stepPromptCommandIndex(1, 3, 'End'), 2);
  assert.equal(stepPromptCommandIndex(0, 3, 'Enter'), null);
  assert.equal(stepPromptCommandIndex(0, 0, 'ArrowDown'), null);

  // Auto-growing textarea height clamping & overflow detection
  assert.deepEqual(computeAutoTextareaHeight(20, 28, 96), { height: 28, overflow: false });
  assert.deepEqual(computeAutoTextareaHeight(64, 28, 96), { height: 64, overflow: false });
  assert.deepEqual(computeAutoTextareaHeight(140, 28, 96), { height: 96, overflow: true });
  assert.deepEqual(computeAutoTextareaHeight(Number.NaN, 48, 180), { height: 48, overflow: false });

  // ReasoningSteps auto-collapse on done, auto-expand on error, and user/controlled precedence
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: false, userInteracted: false, controlled: false,
  }), false);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: true, userInteracted: false, controlled: false,
  }), true);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'thinking', prevHasError: false, hasError: true, userInteracted: false, controlled: false,
  }), true);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'done', nextStatus: 'thinking', prevHasError: false, hasError: false, userInteracted: false, controlled: false,
  }), true);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: false, userInteracted: true, controlled: false,
  }), null);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: false, userInteracted: false, controlled: true,
  }), null);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: false, userInteracted: false, controlled: false, collapseOnDone: false,
  }), null);
  assert.equal(resolveReasoningAutoOpen({
    prevStatus: 'thinking', nextStatus: 'done', prevHasError: false, hasError: true, userInteracted: false, controlled: false, openOnError: false,
  }), null);

  // Elapsed duration formatting
  assert.equal(formatElapsedDuration(-100), '0s');
  assert.equal(formatElapsedDuration(Number.NaN), '0s');
  assert.equal(formatElapsedDuration(0), '0s');
  assert.equal(formatElapsedDuration(12_400), '12s');
  assert.equal(formatElapsedDuration(75_000), '1m 15s');
  assert.equal(formatElapsedDuration(3_720_000), '1h 02m');

  // ToolCall payload formatting, line slicing, auto-open & status aggregation
  assert.equal(formatToolPayload(undefined), null);
  const objPayload = formatToolPayload({ query: 'table', limit: 4 });
  assert.equal(objPayload?.isJson, true);
  assert.ok(objPayload && objPayload.lines.length === 4);
  const jsonStrPayload = formatToolPayload('{"ok":true}');
  assert.equal(jsonStrPayload?.isJson, true);
  assert.equal(jsonStrPayload?.text, '{\n  "ok": true\n}');
  const plainPayload = formatToolPayload('plain output');
  assert.equal(plainPayload?.isJson, false);
  assert.equal(plainPayload?.text, 'plain output');

  const sliced = slicePayloadLines(['l1', 'l2', 'l3', 'l4', 'l5'], 3, false);
  assert.equal(sliced.collapsible, true);
  assert.equal(sliced.hiddenLines, 2);
  assert.equal(sliced.visibleText, 'l1\nl2\nl3');
  assert.equal(slicePayloadLines(['l1', 'l2', 'l3', 'l4', 'l5'], 3, true).visibleText, 'l1\nl2\nl3\nl4\nl5');

  assert.equal(resolveToolCallAutoOpen({ prevStatus: 'running', nextStatus: 'error', userInteracted: false, controlled: false }), true);
  assert.equal(resolveToolCallAutoOpen({ prevStatus: 'error', nextStatus: 'running', userInteracted: false, controlled: false }), false);
  assert.equal(resolveToolCallAutoOpen({ prevStatus: 'running', nextStatus: 'error', userInteracted: true, controlled: false }), null);
  assert.equal(resolveToolCallAutoOpen({ prevStatus: 'running', nextStatus: 'error', userInteracted: false, controlled: true }), null);
  assert.equal(resolveToolCallAutoOpen({ prevStatus: 'running', nextStatus: 'error', userInteracted: false, controlled: false, openOnError: false }), null);

  assert.deepEqual(summarizeToolCallStatuses(['success', 'running', 'error', 'success']), {
    total: 4, running: 1, error: 1, success: 2,
  });

  // MessageActions version clamping
  assert.deepEqual(clampMessageVersion(1, 1), { current: 1, total: 1, visible: false, canPrev: false, canNext: false });
  assert.deepEqual(clampMessageVersion(2, 3), { current: 2, total: 3, visible: true, canPrev: true, canNext: true });
  assert.deepEqual(clampMessageVersion(0, 3), { current: 1, total: 3, visible: true, canPrev: false, canNext: true });
  assert.deepEqual(clampMessageVersion(9, 3), { current: 3, total: 3, visible: true, canPrev: true, canNext: false });
});

test('slidingLogic resolves horizontal/vertical indicator geometry and scroll-aware hover plates', () => {
  const rowItems = [
    { left: 4, top: 4, width: 60, height: 28 },
    { left: 66, top: 4, width: 72, height: 28 },
    { left: 140, top: 4, width: 64, height: 28 },
  ];
  assert.deepEqual(computeSlidingThumbGeometry(rowItems, 1, 'auto'), {
    x: 66, y: 4, width: 72, height: 28, orientation: 'horizontal',
  });
  assert.equal(computeSlidingThumbGeometry(rowItems, 1, 'vertical'), null);

  const colItems = [
    { left: 6, top: 6, width: 40, height: 36 },
    { left: 6, top: 44, width: 40, height: 36 },
    { left: 6, top: 82, width: 40, height: 36 },
  ];
  assert.deepEqual(computeSlidingThumbGeometry(colItems, 2, 'auto'), {
    x: 6, y: 82, width: 40, height: 36, orientation: 'vertical',
  });
  assert.equal(computeSlidingThumbGeometry(colItems, 2, 'horizontal'), null);

  // Wrapped multi-row/multi-column layout returns null safely
  const wrapped = [
    { left: 4, top: 4, width: 60, height: 28 },
    { left: 66, top: 4, width: 60, height: 28 },
    { left: 4, top: 36, width: 60, height: 28 },
  ];
  assert.equal(computeSlidingThumbGeometry(wrapped, 0, 'auto'), null);
  assert.equal(computeSlidingThumbGeometry([{ left: 0, top: 0, width: 40, height: 28 }], 0, 'auto'), null);

  // Relative plate box includes scroll offset and rejects zero-sized boxes
  assert.deepEqual(
    computeRelativePlateBox({ left: 120, top: 240, width: 200, height: 36 }, { left: 100, top: 200, scrollLeft: 0, scrollTop: 48 }),
    { x: 20, y: 88, width: 200, height: 36 },
  );
  assert.equal(
    computeRelativePlateBox({ left: 0, top: 0, width: 0, height: 36 }, { left: 0, top: 0 }),
    null,
  );
});

test('canvasLogic clamps stage inset, resolves pod phases, and auto-hides identity pill', () => {
  assert.equal(clampStageInset(undefined), 6);
  assert.equal(clampStageInset(Number.NaN), 6);
  assert.equal(clampStageInset(-4), 0);
  assert.equal(clampStageInset(40), 24);
  assert.equal(clampStageInset(10.4), 10);

  assert.equal(resolvePodTransitionPhase(null, null), 'idle');
  assert.equal(resolvePodTransitionPhase('R101', 'R101'), 'idle');
  assert.equal(resolvePodTransitionPhase(null, 'R101'), 'split');
  assert.equal(resolvePodTransitionPhase('R101', 'FAIL16'), 'rebind');
  assert.equal(resolvePodTransitionPhase('FAIL16', null), 'merge');

  assert.equal(resolveStageIdentityHidden({ hideIdentity: true }), true);
  assert.equal(resolveStageIdentityHidden({ inspectorSide: 'left', hasInspector: true }), true);
  assert.equal(resolveStageIdentityHidden({ inspectorSide: 'right', hasInspector: true }), false);
  assert.equal(resolveStageIdentityHidden({ inspectorSide: 'left', hasInspector: false }), false);
});
