export interface FormControlState {
  disabled?: boolean;
  readOnly?: boolean;
}

export interface ResolvedFormControlState {
  disabled: boolean;
  readOnly: boolean;
  locked: boolean;
}

/**
 * Resolve effective disabled / readOnly flags for form controls.
 * Explicit child props always take precedence over ancestor Form context.
 */
export function resolveFormControlState(
  control: FormControlState,
  form?: FormControlState,
): ResolvedFormControlState {
  const disabled = control.disabled ?? form?.disabled ?? false;
  const readOnly = control.readOnly ?? form?.readOnly ?? false;
  return { disabled, readOnly, locked: disabled || readOnly };
}

/**
 * Selection and picker controls without native readOnly semantics fall back to
 * disabled when an ancestor Form is readOnly, unless overridden explicitly.
 */
export function resolveSelectionDisabled(
  controlDisabled: boolean | undefined,
  form?: FormControlState,
): boolean {
  if (controlDisabled !== undefined) return controlDisabled;
  return Boolean(form?.disabled || form?.readOnly);
}
