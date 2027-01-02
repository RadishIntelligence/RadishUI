import type { PilotExample } from './component-pilot-examples';

type ExampleBundle = Record<string, readonly PilotExample[]>;
type Loader = () => Promise<ExampleBundle>;

const groupLoaders: Record<string, Loader> = {
  'actions-forms': () => import('./examples/actions-forms').then(m => m.actionsFormsExamples),
  'text-inputs': () => import('./examples/text-inputs').then(m => m.textInputsExamples),
  selectors: () => import('./examples/selectors').then(m => m.selectorsExamples),
  'date-time': () => import('./examples/date-time').then(m => m.dateTimeExamples),
  'choice-controls': () => import('./examples/choice-controls').then(m => m.choiceControlsExamples),
  overlays: () => import('./examples/overlays').then(m => m.overlaysExamples),
  'feedback-status': () => import('./examples/feedback-status').then(m => m.feedbackStatusExamples),
  navigation: () => import('./examples/navigation').then(m => m.navigationExamples),
  data: () => import('./examples/data').then(m => m.dataExamples),
  primitives: () => import('./examples/primitives').then(m => m.primitivesExamples),
  agent: () => import('./examples/agent').then(m => m.agentExamples),
  canvas: () => import('./examples/canvas').then(m => m.canvasExamples),
};

const groupMembers: Record<string, readonly string[]> = {
  'actions-forms': ['button', 'form-field', 'form', 'icon-button'],
  'text-inputs': ['input', 'input-number', 'textarea', 'input-otp', 'tag-input', 'upload'],
  selectors: ['select', 'combobox', 'slider', 'multi-select', 'cascader', 'color-picker', 'tree-select'],
  'date-time': ['calendar', 'date-picker', 'date-range-picker', 'time-picker'],
  'choice-controls': ['tabs', 'radio-group', 'checkbox', 'checkbox-group', 'switch', 'accordion', 'toggle-group', 'rate', 'transfer'],
  overlays: ['dialog', 'drawer', 'menu', 'popover', 'tooltip', 'popconfirm', 'context-menu', 'hover-card'],
  'feedback-status': ['inline-alert', 'empty', 'skeleton', 'toast', 'avatar', 'badge', 'tag', 'kbd', 'status-badge', 'progress', 'spin', 'result'],
  navigation: ['pagination', 'table-of-contents', 'breadcrumb', 'command', 'steps', 'nav-menu'],
  data: ['table', 'tree', 'data-table', 'timeline', 'statistic', 'sparkline', 'image', 'typography'],
  primitives: ['card', 'section', 'description-list', 'separator', 'theme', 'config-provider', 'scroll-area', 'code-block', 'resizable'],
  agent: ['prompt-input', 'conversation', 'reasoning-steps', 'plan-card', 'tool-call', 'message-actions'],
  canvas: ['canvas-stage', 'floating-rail', 'floating-panel'],
};

const componentGroupMap = new Map<string, string>();
for (const [group, ids] of Object.entries(groupMembers)) {
  for (const id of ids) componentGroupMap.set(id, group);
}
// ConfirmDialog lives inside overlays.tsx alongside Dialog.
componentGroupMap.set('confirm-dialog', 'overlays');

const loadedBundles = new Map<string, ExampleBundle>();
const pendingLoads = new Map<string, Promise<ExampleBundle>>();

export function hasComponentExamples(id: string): boolean {
  return componentGroupMap.has(id);
}

export function getCachedExamples(id: string): readonly PilotExample[] | undefined {
  const group = componentGroupMap.get(id);
  return group ? loadedBundles.get(group)?.[id] : undefined;
}

export async function loadComponentExamples(id: string): Promise<readonly PilotExample[] | undefined> {
  const group = componentGroupMap.get(id);
  if (!group) return undefined;
  const cached = loadedBundles.get(group);
  if (cached) return cached[id];
  let request = pendingLoads.get(group);
  if (!request) {
    request = groupLoaders[group]().then(bundle => {
      loadedBundles.set(group, bundle);
      pendingLoads.delete(group);
      return bundle;
    });
    pendingLoads.set(group, request);
  }
  const bundle = await request;
  return bundle[id];
}
