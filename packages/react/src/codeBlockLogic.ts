export type CodeBlockDiffKind = 'add' | 'remove' | 'context';

export interface ParsedCodeLine {
  number: number;
  text: string;
  diffKind: CodeBlockDiffKind;
  highlighted: boolean;
}

export interface ParsedCodeResult {
  lines: readonly ParsedCodeLine[];
  added: number;
  removed: number;
}

export function classifyDiffLine(line: string): CodeBlockDiffKind {
  if (line.startsWith('+') && !line.startsWith('+++')) return 'add';
  if (line.startsWith('-') && !line.startsWith('---')) return 'remove';
  return 'context';
}

export function parseCodeLines(
  code: string,
  diff = false,
  highlightLines?: readonly number[],
): ParsedCodeResult {
  const normalized = code.replace(/\r\n?/g, '\n');
  const trimmed = normalized.endsWith('\n') ? normalized.slice(0, -1) : normalized;
  const rawLines = trimmed.length === 0 ? [''] : trimmed.split('\n');
  const highlightSet = highlightLines && highlightLines.length > 0 ? new Set(highlightLines) : null;

  let added = 0;
  let removed = 0;
  const lines: ParsedCodeLine[] = rawLines.map((text, index) => {
    const number = index + 1;
    const diffKind = diff ? classifyDiffLine(text) : 'context';
    if (diffKind === 'add') added += 1;
    else if (diffKind === 'remove') removed += 1;
    return {
      number,
      text,
      diffKind,
      highlighted: Boolean(highlightSet?.has(number)),
    };
  });

  return { lines, added, removed };
}

export function resolveVisibleLines(
  lines: readonly ParsedCodeLine[],
  maxLines?: number,
  expanded = false,
): {
  visibleLines: readonly ParsedCodeLine[];
  collapsible: boolean;
  hiddenCount: number;
} {
  const limit = maxLines !== undefined && Number.isFinite(maxLines) ? Math.max(1, Math.floor(maxLines)) : undefined;
  if (limit === undefined || lines.length <= limit) {
    return { visibleLines: lines, collapsible: false, hiddenCount: 0 };
  }
  const hiddenCount = lines.length - limit;
  return {
    visibleLines: expanded ? lines : lines.slice(0, limit),
    collapsible: true,
    hiddenCount,
  };
}
