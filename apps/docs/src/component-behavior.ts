import type { BehaviorEntry } from './component-api-types.ts';
import { authoredBehaviorActionsFields } from './component-behavior/actions-fields.ts';
import { authoredBehaviorSelectionFeedback } from './component-behavior/selection-feedback.ts';
import { authoredBehaviorNavigationPrimitives } from './component-behavior/navigation-primitives.ts';

/**
 * Per-component behavior attribution and accessibility declarations aggregated from
 * `./component-behavior/`. Consumed by `scripts/generate-api.mjs`; do not import from the site.
 */
export const authoredBehavior: Record<string, readonly BehaviorEntry[]> = {
  ...authoredBehaviorActionsFields,
  ...authoredBehaviorSelectionFeedback,
  ...authoredBehaviorNavigationPrimitives,
};
