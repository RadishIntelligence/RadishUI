import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { useRadishConfig } from './ConfigProvider';
import { useFieldContext, type FieldSurface } from './Fields';
import { ChevronDownIcon, XIcon } from './Icons';
import { Tree, type TreeNode } from './Tree';

export interface TreeSelectProps {
  /** 树形节点选项列表。 */
  nodes: readonly TreeNode[];
  /** 受控选中值；单选为 string，多选为 string[]。 */
  value?: string | readonly string[] | null;
  /** 非受控初始选中值。 */
  defaultValue?: string | readonly string[] | null;
  /** 选中变化回调。 */
  onValueChange?: (value: string | string[] | null) => void;
  /** 开启多选模式（树内启用复选框级联勾选，触发器展示标签芯片）。 */
  multiple?: boolean;
  /** 多选时最多直接显示的标签数；超出折叠为 +N 胶囊。 */
  maxTagCount?: number;
  /** 开启内置节点搜索过滤与高亮。 */
  searchable?: boolean;
  /** 初始是否展开全部节点。 */
  defaultExpandAll?: boolean;
  /** 未选择时的占位文案；未传时读取 ConfigProvider 语言包。 */
  placeholder?: string;
  /** 启用一键清空按钮。 */
  clearable?: boolean;
  /** 独立使用时的可访问名称；FormField 内自动关联。 */
  label?: string;
  /** 禁用树选择器。 */
  disabled?: boolean;
  /** 触发器表面样式。 */
  surface?: FieldSurface;
  /** 触发器自定义 id；FormField 内自动继承。 */
  id?: string;
  /** 附加类名。 */
  className?: string;
}

function flattenLabels(nodes: readonly TreeNode[], map = new Map<string, string>()): Map<string, string> {
  for (const node of nodes) {
    map.set(node.key, node.label);
    if (node.children) flattenLabels(node.children, map);
  }
  return map;
}

function toKeyArray(value: string | readonly string[] | null | undefined): string[] {
  if (value === null || value === undefined || value === '') return [];
  return Array.isArray(value) ? [...value] : [value as string];
}

export function TreeSelect({
  nodes,
  value,
  defaultValue = null,
  onValueChange,
  multiple = false,
  maxTagCount,
  searchable = true,
  defaultExpandAll = true,
  placeholder,
  clearable = true,
  label,
  disabled = false,
  surface = 'outline',
  id,
  className = '',
}: TreeSelectProps) {
  const field = useFieldContext();
  const { locale } = useRadishConfig();
  const [open, setOpen] = useState(false);
  const [uncontrolled, setUncontrolled] = useState<string[]>(() => toKeyArray(defaultValue));
  const triggerRef = useRef<HTMLDivElement>(null);

  const isControlled = value !== undefined;
  const selectedKeys = isControlled ? toKeyArray(value) : uncontrolled;
  const labelMap = useMemo(() => flattenLabels(nodes), [nodes]);

  const resolvedPlaceholder = placeholder ?? (multiple ? locale.multiSelect.placeholder : locale.combobox.placeholder);

  useEffect(() => {
    if (disabled && open) setOpen(false);
  }, [disabled, open]);

  function commitKeys(nextKeys: string[]) {
    if (!isControlled) setUncontrolled(nextKeys);
    if (multiple) onValueChange?.(nextKeys);
    else onValueChange?.(nextKeys[0] ?? null);
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled || event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
    }
  }

  const visibleChips = maxTagCount !== undefined && maxTagCount >= 0
    ? selectedKeys.slice(0, maxTagCount)
    : selectedKeys;
  const overflowCount = selectedKeys.length - visibleChips.length;

  return <PopoverPrimitive.Root open={disabled ? false : open} onOpenChange={next => { if (!disabled) setOpen(next); }}>
    <PopoverPrimitive.Trigger asChild>
      <div
        ref={triggerRef}
        id={id ?? field?.id}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-haspopup="tree"
        aria-disabled={disabled || undefined}
        aria-label={label}
        aria-labelledby={!label ? field?.labelId : undefined}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid || undefined}
        data-surface={surface}
        data-disabled={disabled || undefined}
        data-state={open ? 'open' : 'closed'}
        className={`rd-multiselect__trigger ${className}`.trim()}
        onKeyDown={handleTriggerKeyDown}>
        <div className="rd-multiselect__values">
          {selectedKeys.length === 0 ? (
            <span className="rd-combobox__placeholder">{resolvedPlaceholder}</span>
          ) : multiple ? (
            <>
              {visibleChips.map(key => {
                const text = labelMap.get(key) ?? key;
                return <span key={key} className="rd-multiselect__chip">
                  <span className="rd-multiselect__chip-label">{text}</span>
                  {!disabled && (
                    <button
                      type="button"
                      className="rd-multiselect__chip-remove"
                      aria-label={locale.multiSelect.removeTag(text)}
                      onPointerDown={event => event.stopPropagation()}
                      onClick={event => {
                        event.stopPropagation();
                        commitKeys(selectedKeys.filter(item => item !== key));
                      }}>
                      <XIcon size={12} />
                    </button>
                  )}
                </span>;
              })}
              {overflowCount > 0 && (
                <span className="rd-multiselect__chip rd-multiselect__overflow">+{overflowCount}</span>
              )}
            </>
          ) : (
            <span className="rd-cascader__value">{labelMap.get(selectedKeys[0]) ?? selectedKeys[0]}</span>
          )}
        </div>
        <div className="rd-multiselect__controls">
          {clearable && selectedKeys.length > 0 && !disabled && (
            <button
              type="button"
              className="rd-input-group__clear"
              aria-label={locale.common.clear}
              onPointerDown={event => event.stopPropagation()}
              onClick={event => {
                event.stopPropagation();
                commitKeys([]);
                triggerRef.current?.focus();
              }}>
              <XIcon size={14} />
            </button>
          )}
          <span className="rd-multiselect__chevron" aria-hidden="true"><ChevronDownIcon size={16} /></span>
        </div>
      </div>
    </PopoverPrimitive.Trigger>
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        className="rd-popover rd-tree-select__popover"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        onCloseAutoFocus={event => {
          if (triggerRef.current?.isConnected) {
            event.preventDefault();
            triggerRef.current.focus({ preventScroll: true });
          }
        }}>
        <Tree
          nodes={nodes}
          defaultExpandAll={defaultExpandAll}
          searchable={searchable}
          checkable={multiple}
          checkedKeys={multiple ? selectedKeys : undefined}
          selectedKeys={multiple ? [] : selectedKeys}
          label={label ?? resolvedPlaceholder}
          className="rd-tree--embedded"
          onCheckedKeysChange={multiple ? next => commitKeys(next) : undefined}
          onSelectedKeysChange={!multiple ? next => {
            commitKeys(next);
            setOpen(false);
          } : undefined}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  </PopoverPrimitive.Root>;
}
