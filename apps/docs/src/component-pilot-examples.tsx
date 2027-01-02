import type { ReactNode } from 'react';
import { actionsFormsExamples } from './examples/actions-forms';
import { textInputsExamples } from './examples/text-inputs';
import { selectorsExamples } from './examples/selectors';
import { dateTimeExamples } from './examples/date-time';
import { choiceControlsExamples } from './examples/choice-controls';
import { overlaysExamples } from './examples/overlays';
import { feedbackStatusExamples } from './examples/feedback-status';
import { navigationExamples } from './examples/navigation';
import { dataExamples } from './examples/data';
import { primitivesExamples } from './examples/primitives';
import { agentExamples } from './examples/agent';
import { canvasExamples } from './examples/canvas';

export interface PilotExample {
  id: string;
  /** 中文示例标题；英文切换下由 `titleEn` 替代。 */
  title: string;
  titleEn: string;
  /** 中文示例说明；英文切换下由 `descriptionEn` 替代。 */
  description: string;
  descriptionEn: string;
  code: string;
  preview: ReactNode;
}

export const pilotExamples: Record<string, readonly PilotExample[]> = {
  ...actionsFormsExamples,
  ...textInputsExamples,
  ...selectorsExamples,
  ...dateTimeExamples,
  ...choiceControlsExamples,
  ...overlaysExamples,
  ...feedbackStatusExamples,
  ...navigationExamples,
  ...dataExamples,
  ...primitivesExamples,
  ...agentExamples,
  ...canvasExamples,
};
