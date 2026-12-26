import type { AuthoredPilotDoc } from './component-api-types.ts';
import { authoredDocsActionsFields } from './component-api/actions-fields.ts';
import { authoredDocsSelectionFeedback } from './component-api/selection-feedback.ts';
import { authoredDocsNavigationPrimitives } from './component-api/navigation-primitives.ts';

/**
 * Authored API fallback data aggregated from `./component-api/`.
 * `scripts/generate-api.mjs` combines it with props declared in packages/react/src.
 * Do not import this module from the site; use component-api.generated.ts.
 */
export const authoredDocs: Record<string, AuthoredPilotDoc> = {
  ...authoredDocsActionsFields,
  ...authoredDocsSelectionFeedback,
  ...authoredDocsNavigationPrimitives,
};
