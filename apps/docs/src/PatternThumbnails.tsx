import type { ReactNode } from 'react';
import type { PatternId } from './pattern-titles';

/**
 * Semantic-token wireframe thumbnails for the 6 interactive patterns.
 * Responds live to light/dark, accent, and radius presets without mounting
 * interactive controls inside catalog links.
 */
function renderPatternThumb(id: PatternId): ReactNode {
  switch (id) {
    case 'resource-browser':
      return <div className="pt-browser">
        <div className="pt-browser__bar">
          <span className="pt-input"><span className="ct-line ct-line--md" /></span>
          <span className="pt-pill" />
          <span className="ct-btn ct-btn--primary pt-btn-xs" />
        </div>
        <div className="pt-browser__split">
          <div className="pt-browser__list">
            <span className="pt-row is-on"><i className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></span>
            <span className="pt-row"><i className="ct-dot" /><span className="ct-line ct-line--sm" /></span>
            <span className="pt-row"><i className="ct-dot" /><span className="ct-line ct-line--md" /></span>
          </div>
          <div className="pt-browser__detail">
            <span className="ct-line ct-line--sm ct-line--accent" />
            <span className="ct-line ct-line--md" />
            <span className="ct-line ct-line--sm" />
          </div>
        </div>
      </div>;
    case 'settings-form':
      return <div className="pt-panel">
        <div className="ct-seg pt-seg-sm">
          <span className="ct-seg__item is-on" />
          <span className="ct-seg__item" />
          <span className="ct-seg__item" />
        </div>
        <div className="pt-form-row">
          <span className="ct-line ct-line--md" />
          <span className="ct-switch is-on pt-switch-sm"><i /></span>
        </div>
        <div className="pt-form-row">
          <span className="ct-line ct-line--sm" />
          <span className="ct-switch pt-switch-sm"><i /></span>
        </div>
        <div className="pt-footer">
          <span className="ct-dot ct-dot--warn" />
          <span className="ct-line ct-line--sm" />
          <span className="ct-btn ct-btn--primary pt-btn-xs pt-push" />
        </div>
      </div>;
    case 'create-resource-dialog':
      return <div className="pt-backdrop">
        <div className="pt-modal">
          <span className="ct-line ct-line--md ct-line--accent" />
          <span className="pt-input pt-input--wide"><span className="ct-line ct-line--sm" /></span>
          <div className="pt-drop">
            <span className="ct-dot ct-dot--accent" />
            <span className="ct-line ct-line--sm" />
          </div>
          <div className="pt-footer">
            <span className="ct-btn ct-btn--outline pt-btn-xs pt-push" />
            <span className="ct-btn ct-btn--primary pt-btn-xs" />
          </div>
        </div>
      </div>;
    case 'inline-draft-safeguard':
      return <div className="pt-popconfirm-scene">
        <div className="pt-bubble">
          <div className="ct-row-tight">
            <span className="ct-dot ct-dot--warn" />
            <span className="ct-line ct-line--md" />
          </div>
          <div className="pt-footer">
            <span className="ct-btn ct-btn--outline pt-btn-xs pt-push" />
            <span className="ct-btn ct-btn--primary pt-btn-xs" />
          </div>
        </div>
        <div className="pt-anchor-bar">
          <span className="ct-dot ct-dot--warn" />
          <span className="ct-line ct-line--sm" />
          <span className="ct-btn ct-btn--soft pt-btn-xs pt-push" />
        </div>
      </div>;
    case 'destructive-confirmation':
      return <div className="pt-backdrop">
        <div className="pt-modal pt-modal--danger">
          <div className="ct-row-tight">
            <span className="pt-danger-dot" />
            <span className="ct-line ct-line--md" />
          </div>
          <span className="ct-line ct-line--lg" />
          <div className="pt-footer">
            <span className="ct-btn ct-btn--outline pt-btn-xs pt-push pt-btn-focus" />
            <span className="pt-btn-danger" />
          </div>
        </div>
      </div>;
    case 'async-state-recovery':
      return <div className="pt-triptych">
        <div className="pt-state-tile">
          <span className="ct-spin pt-spin-sm" />
          <span className="ct-line ct-line--xs" />
        </div>
        <div className="pt-state-tile">
          <span className="ct-empty-ring pt-empty-sm" />
          <span className="ct-line ct-line--xs" />
        </div>
        <div className="pt-state-tile pt-state-tile--err">
          <span className="pt-danger-dot">!</span>
          <span className="ct-btn ct-btn--soft pt-btn-xs" />
        </div>
      </div>;
    case 'batch-table-actions':
      return <div className="pt-panel">
        <div className="pt-browser__bar">
          <span className="ct-dot ct-dot--accent" />
          <span className="ct-line ct-line--sm" />
          <span className="ct-btn ct-btn--soft pt-btn-xs pt-push" />
          <span className="pt-btn-danger" />
        </div>
        <div className="pt-browser__list">
          <span className="pt-row is-on"><i className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></span>
          <span className="pt-row is-on"><i className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--sm" /></span>
          <span className="pt-row"><i className="ct-dot" /><span className="ct-line ct-line--md" /></span>
        </div>
      </div>;
    case 'multi-step-wizard':
      return <div className="pt-panel">
        <div className="ct-row-tight">
          <span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--xs" />
          <span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--xs" />
          <span className="ct-dot" />
        </div>
        <span className="pt-input pt-input--wide"><span className="ct-line ct-line--md" /></span>
        <div className="pt-footer">
          <span className="ct-btn ct-btn--outline pt-btn-xs pt-push" />
          <span className="ct-btn ct-btn--primary pt-btn-xs" />
        </div>
      </div>;
    case 'ai-agent-workspace':
      return <div className="pt-panel pt-browser">
        <div className="pt-browser__main">
          <div className="ct-stack-xs">
            <span className="ct-chat__msg is-user" />
            <span className="ct-chat__msg is-ai" />
          </div>
          <div className="ct-prompt">
            <span className="ct-prompt__badge" />
            <span className="ct-line ct-line--sm" />
            <span className="ct-prompt__send" />
          </div>
        </div>
        <div className="pt-browser__detail">
          <span className="ct-line ct-line--sm ct-line--accent" />
          <span className="ct-line ct-line--lg" />
          <span className="ct-line ct-line--md" />
        </div>
      </div>;
  }
}

export function PatternThumbnail({ id }: { id: PatternId }) {
  return <span className="catalog-card__thumb pattern-card__thumb" aria-hidden="true">
    {renderPatternThumb(id)}
  </span>;
}
