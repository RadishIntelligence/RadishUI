import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Dialog as DialogPrimitive, Popover as PopoverPrimitive } from 'radix-ui';
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from './Icons';
import { Kbd } from './Kbd';
import { useFieldContext, useFormContext, type FieldSurface } from './Fields';
import { resolveSelectionDisabled } from './formControlLogic';
import { useHoverPlate } from './useHoverPlate';

export interface CommandItem {
  /** 稳定标识。 */
  id: string;
  /** 展示文案。 */
  label: string;
  /** 可选所属分组名；相同分组自动归类并显示分组标题。 */
  group?: string;
  /** 可选辅助说明或副标题。 */
  description?: string;
  /** 前置图标。 */
  icon?: ReactNode;
  /** 右侧快捷键提示（如 ⌘K）。 */
  shortcut?: string;
  /** 额外搜索关键词，不直接显示但参与过滤。 */
  keywords?: readonly string[];
  /** 禁用项；跳过键盘高亮。 */
  disabled?: boolean;
  /** 选中或回车激活回调。 */
  onSelect?: () => void;
}

export interface CommandProps {
  /** 命令条目列表，支持按 group 自动分组。 */
  items: readonly CommandItem[];
  /** 命令列表的可访问名称。 */
  label?: string;
  /** 搜索框占位文案。 */
  placeholder?: string;
  /** 无匹配条目时的空态文案。 */
  emptyText?: string;
  /** 受控搜索词。 */
  query?: string;
  /** 搜索词变化回调。 */
  onQueryChange?(query: string): void;
  /** 选中任意可用项时的统一回调（也会触发项自身 onSelect）。 */
  onSelect?(item: CommandItem): void;
  /** 挂载时自动聚焦搜索框。 */
  autoFocus?: boolean;
  /** 附加类名。 */
  className?: string;
}

export interface CommandDialogProps extends Omit<CommandProps, 'autoFocus'> {
  /** 受控打开状态。 */
  open: boolean;
  /** 关闭或快捷键切换请求回调。 */
  onOpenChange(open: boolean): void;
  /** 对话框的可访问标题（视觉隐藏）。 */
  title?: string;
  /** 启用全局 Cmd+K / Ctrl+K 快捷键开关。 */
  enableShortcut?: boolean;
  /** 选中命令后是否自动关闭面板。 */
  closeOnSelect?: boolean;
}

export interface ComboboxOption {
  /** 选项提交值。 */
  value: string;
  /** 选项展示文案。 */
  label: string;
  /** 可选所属分组名；相同分组自动归类。 */
  group?: string;
  /** 可选辅助说明。 */
  description?: string;
  /** 前置图标。 */
  icon?: ReactNode;
  /** 额外搜索关键词，不直接显示但参与过滤。 */
  keywords?: readonly string[];
  /** 禁用选项。 */
  disabled?: boolean;
}

export interface ComboboxProps {
  /** 受控当前值。 */
  value: string;
  /** 选择变化回调。 */
  onValueChange(value: string): void;
  /** 可选项列表，支持按 group 自动分组。 */
  options: readonly ComboboxOption[];
  /** 未选中时的占位文案。 */
  placeholder?: string;
  /** 浮层内搜索框占位文案。 */
  searchPlaceholder?: string;
  /** 无匹配选项时的空态文案。 */
  emptyText?: string;
  /** 独立使用时为触发器提供可访问名称；FormField 内可省略。 */
  label?: string;
  /** 禁用选择器。 */
  disabled?: boolean;
  /** 尺寸：sm 用于工具条，md 用于表单。 */
  size?: 'sm' | 'md';
  /** 表面样式：outline 默认描边，filled 柔底。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；在 FormField 内自动关联。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

interface SearchableEntry {
  id: string;
  label: string;
  group?: string;
  description?: string;
  icon?: ReactNode;
  shortcut?: string;
  keywords?: readonly string[];
  disabled?: boolean;
}

function matchesQuery(entry: SearchableEntry, query: string): boolean {
  const tokens = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = [entry.label, entry.description ?? '', entry.group ?? '', ...(entry.keywords ?? [])]
    .join(' ')
    .toLocaleLowerCase();
  return tokens.every(token => haystack.includes(token));
}

function groupEntries<T extends SearchableEntry>(entries: readonly T[]): readonly { group?: string; items: T[] }[] {
  const groups: { group?: string; items: T[] }[] = [];
  const byName = new Map<string | undefined, { group?: string; items: T[] }>();
  for (const entry of entries) {
    let bucket = byName.get(entry.group);
    if (!bucket) {
      bucket = { group: entry.group, items: [] };
      byName.set(entry.group, bucket);
      groups.push(bucket);
    }
    bucket.items.push(entry);
  }
  return groups;
}

export function SearchableList<T extends SearchableEntry>({
  entries,
  selectedId,
  selectedIds,
  multiSelect = false,
  label,
  placeholder,
  emptyText,
  query: controlledQuery,
  onQueryChange,
  onSelect,
  onBackspaceEmpty,
  autoFocus = false,
  className = '',
}: {
  entries: readonly T[];
  selectedId?: string;
  selectedIds?: readonly string[];
  multiSelect?: boolean;
  label: string;
  placeholder: string;
  emptyText: string;
  query?: string;
  onQueryChange?(query: string): void;
  onSelect(entry: T): void;
  onBackspaceEmpty?: () => void;
  autoFocus?: boolean;
  className?: string;
}) {
  const [internalQuery, setInternalQuery] = useState('');
  const query = controlledQuery ?? internalQuery;
  const setQuery = (next: string) => {
    if (controlledQuery === undefined) setInternalQuery(next);
    onQueryChange?.(next);
  };
  const baseId = useId();
  const listId = `${baseId}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { plateRef } = useHoverPlate(listRef, {
    itemSelector: '.rd-command__item',
    trackedSelector: '.rd-command__item[data-highlighted]',
  });

  const filtered = useMemo(() => entries.filter(entry => matchesQuery(entry, query)), [entries, query]);
  const grouped = useMemo(() => groupEntries(filtered), [filtered]);
  const enabledIds = useMemo(() => filtered.filter(entry => !entry.disabled).map(entry => entry.id), [filtered]);

  const [highlightedId, setHighlightedId] = useState<string | undefined>(() => {
    if (selectedId && enabledIds.includes(selectedId)) return selectedId;
    return enabledIds[0];
  });

  // Derive the effective highlighted id synchronously so typing and immediately pressing
  // Enter never races with a post-render effect.
  const activeHighlightedId = highlightedId && enabledIds.includes(highlightedId)
    ? highlightedId
    : (selectedId && enabledIds.includes(selectedId) ? selectedId : enabledIds[0]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  function scrollOptionIntoView(id: string) {
    const element = listRef.current?.querySelector<HTMLElement>(`[data-command-id="${CSS.escape(id)}"]`);
    element?.scrollIntoView({ block: 'nearest' });
  }

  function moveHighlight(delta: number) {
    if (enabledIds.length === 0) return;
    const currentIndex = activeHighlightedId ? enabledIds.indexOf(activeHighlightedId) : -1;
    const nextIndex = currentIndex === -1
      ? (delta > 0 ? 0 : enabledIds.length - 1)
      : (currentIndex + delta + enabledIds.length) % enabledIds.length;
    const nextId = enabledIds[nextIndex];
    setHighlightedId(nextId);
    scrollOptionIntoView(nextId);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveHighlight(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveHighlight(-1);
    } else if (event.key === 'Home' && enabledIds.length > 0) {
      event.preventDefault();
      setHighlightedId(enabledIds[0]);
      scrollOptionIntoView(enabledIds[0]);
    } else if (event.key === 'End' && enabledIds.length > 0) {
      event.preventDefault();
      const last = enabledIds[enabledIds.length - 1];
      setHighlightedId(last);
      scrollOptionIntoView(last);
    } else if (event.key === 'Enter' && activeHighlightedId) {
      const target = filtered.find(entry => entry.id === activeHighlightedId && !entry.disabled);
      if (target) {
        event.preventDefault();
        onSelect(target);
      }
    } else if (event.key === 'Backspace' && query === '' && onBackspaceEmpty) {
      event.preventDefault();
      onBackspaceEmpty();
    }
  }

  const activeOptionDomId = activeHighlightedId ? `${baseId}-opt-${activeHighlightedId}` : undefined;

  return <div className={`rd-command ${className}`.trim()}>
    <div className="rd-command__input-wrap">
      <SearchIcon className="rd-command__search-icon" size={16} />
      <input
        ref={inputRef}
        type="text"
        className="rd-command__input"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-activedescendant={activeOptionDomId}
        aria-label={label}
        placeholder={placeholder}
        value={query}
        onChange={event => setQuery(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {query && <button type="button" className="rd-command__clear" aria-label="清除搜索" onClick={() => { setQuery(''); inputRef.current?.focus(); }}>
        <XIcon size={14} />
      </button>}
    </div>
    <div ref={listRef} id={listId} className="rd-command__list" role="listbox" aria-multiselectable={multiSelect || undefined} aria-label={label}>
      <span ref={plateRef} className="rd-hover-plate rd-command__plate" aria-hidden="true" />
      {filtered.length === 0
        ? <div className="rd-command__empty" role="status">{emptyText}</div>
        : grouped.map((section, groupIndex) => {
          const groupLabelId = section.group ? `${baseId}-group-${groupIndex}` : undefined;
          return <div key={section.group ?? `ungrouped-${groupIndex}`} className="rd-command__group"
            role={section.group ? 'group' : undefined} aria-labelledby={groupLabelId}>
            {section.group && <div id={groupLabelId} className="rd-command__group-label">{section.group}</div>}
            {section.items.map(entry => {
              const isHighlighted = activeHighlightedId === entry.id && !entry.disabled;
              const isSelected = selectedIds !== undefined
                ? selectedIds.includes(entry.id)
                : (selectedId !== undefined && selectedId === entry.id);
              return <div
                key={entry.id}
                id={`${baseId}-opt-${entry.id}`}
                data-command-id={entry.id}
                role="option"
                aria-selected={isSelected}
                aria-disabled={entry.disabled || undefined}
                data-highlighted={isHighlighted ? '' : undefined}
                data-selected={isSelected ? '' : undefined}
                data-disabled={entry.disabled ? '' : undefined}
                className="rd-command__item"
                onMouseMove={() => { if (!entry.disabled && activeHighlightedId !== entry.id) setHighlightedId(entry.id); }}
                onMouseDown={event => event.preventDefault()}
                onClick={() => { if (!entry.disabled) onSelect(entry); }}>
                {multiSelect && <span className="rd-command__checkbox" data-checked={isSelected ? '' : undefined} aria-hidden="true">
                  {isSelected && <CheckIcon size={11} />}
                </span>}
                {entry.icon && <span className="rd-command__item-icon" aria-hidden="true">{entry.icon}</span>}
                <span className="rd-command__item-text">
                  <span className="rd-command__item-label">{entry.label}</span>
                  {entry.description && <span className="rd-command__item-desc">{entry.description}</span>}
                </span>
                {entry.shortcut && <Kbd size="sm" className="rd-command__shortcut">{entry.shortcut}</Kbd>}
                {!multiSelect && isSelected && <CheckIcon className="rd-command__check" size={15} />}
              </div>;
            })}
          </div>;
        })}
    </div>
  </div>;
}

export function Command({
  items,
  label = '命令列表',
  placeholder = '输入命令或关键词…',
  emptyText = '没有匹配的命令',
  query,
  onQueryChange,
  onSelect,
  autoFocus = false,
  className = '',
}: CommandProps) {
  return <SearchableList
    entries={items}
    label={label}
    placeholder={placeholder}
    emptyText={emptyText}
    query={query}
    onQueryChange={onQueryChange}
    autoFocus={autoFocus}
    className={className}
    onSelect={item => {
      item.onSelect?.();
      onSelect?.(item);
    }}
  />;
}

export function CommandDialog({
  open,
  onOpenChange,
  title = '快捷命令',
  enableShortcut = true,
  closeOnSelect = true,
  items,
  label = '命令列表',
  placeholder = '输入命令或关键词…',
  emptyText = '没有匹配的命令',
  query: controlledQuery,
  onQueryChange,
  onSelect,
  className = '',
}: CommandDialogProps) {
  const [internalQuery, setInternalQuery] = useState('');
  const previousFocus = useRef<HTMLElement | null>(null);
  const query = controlledQuery ?? internalQuery;

  useEffect(() => {
    if (!enableShortcut) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enableShortcut, open, onOpenChange]);

  useEffect(() => {
    if (!open && controlledQuery === undefined) setInternalQuery('');
  }, [open, controlledQuery]);

  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="rd-dialog-overlay" />
      <DialogPrimitive.Content
        className={`rd-command-dialog ${className}`.trim()}
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={event => {
          if (previousFocus.current?.isConnected) {
            event.preventDefault();
            previousFocus.current.focus({ preventScroll: true });
          }
        }}>
        <DialogPrimitive.Title className="rd-sr-only">{title}</DialogPrimitive.Title>
        <Command
          items={items}
          label={label}
          placeholder={placeholder}
          emptyText={emptyText}
          query={query}
          onQueryChange={next => {
            if (controlledQuery === undefined) setInternalQuery(next);
            onQueryChange?.(next);
          }}
          autoFocus
          onSelect={item => {
            onSelect?.(item);
            if (closeOnSelect) onOpenChange(false);
          }}
        />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}

export function Combobox({
  value,
  onValueChange,
  options,
  placeholder = '请选择',
  searchPlaceholder = '搜索选项…',
  emptyText = '没有匹配的选项',
  label,
  disabled: disabledProp,
  size = 'md',
  surface = 'outline',
  id,
  className = '',
}: ComboboxProps) {
  const field = useFieldContext();
  const disabled = resolveSelectionDisabled(disabledProp, useFormContext());
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);

  const selected = useMemo(() => options.find(option => option.value === value), [options, value]);
  const entries = useMemo(() => options.map(option => ({ ...option, id: option.value })), [options]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <button
        ref={triggerRef}
        type="button"
        id={id ?? field?.id}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        aria-labelledby={!label ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        disabled={disabled}
        data-size={size}
        data-surface={surface}
        className={`rd-select rd-combobox__trigger ${className}`.trim()}>
        <span className={selected ? undefined : 'rd-combobox__placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <span><ChevronDownIcon size={16} /></span>
      </button>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-combobox__content"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <SearchableList
          entries={entries}
          selectedId={value}
          label={label ?? placeholder}
          placeholder={searchPlaceholder}
          emptyText={emptyText}
          query={query}
          onQueryChange={setQuery}
          autoFocus
          onSelect={entry => {
            onValueChange(entry.value);
            setOpen(false);
          }}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
