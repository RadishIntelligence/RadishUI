import { apiDescriptionEnActionsFields } from './component-api-en/actions-fields.ts';
import { apiDescriptionEnSelectionFeedback } from './component-api-en/selection-feedback.ts';
import { apiDescriptionEnNavigationPrimitives } from './component-api-en/navigation-primitives.ts';

/**
 * Authored English API descriptions aggregated from `./component-api-en/`.
 * `scripts/generate-api.mjs` joins them with generated API rows by component id and key.
 */
export const apiDescriptionEn: Record<string, Record<string, string>> = {
  ...apiDescriptionEnActionsFields,
  ...apiDescriptionEnSelectionFeedback,
  ...apiDescriptionEnNavigationPrimitives,
};
