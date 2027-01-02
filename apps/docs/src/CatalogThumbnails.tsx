import type { ReactNode } from 'react';
import type { ComponentGroupId } from './component-catalog';

/**
 * Pure semantic-token visual thumbnails for the 70-entry component catalog.
 * Thumbnails respond live to theme, accent, and radius presets without mounting
 * heavy interactive instances or skewing real-page adoption counts.
 */
function renderThumb(id: string, group: ComponentGroupId): ReactNode {
  switch (id) {
    case 'button':
      return <div className="ct-row">
        <span className="ct-btn ct-btn--primary" />
        <span className="ct-btn ct-btn--soft" />
        <span className="ct-btn ct-btn--outline" />
      </div>;
    case 'icon-button':
      return <div className="ct-row">
        <span className="ct-sq ct-sq--primary" />
        <span className="ct-sq" />
        <span className="ct-sq ct-sq--ghost" />
      </div>;
    case 'input':
      return <div className="ct-field"><span className="ct-line ct-line--md" /><span className="ct-dot" /></div>;
    case 'textarea':
      return <div className="ct-box ct-stack"><span className="ct-line ct-line--lg" /><span className="ct-line ct-line--md" /><span className="ct-line ct-line--sm" /></div>;
    case 'input-number':
      return <div className="ct-row"><span className="ct-sq ct-sq--sm" /><span className="ct-field ct-field--narrow"><span className="ct-num">24</span></span><span className="ct-sq ct-sq--sm" /></div>;
    case 'input-otp':
      return <div className="ct-row"><span className="ct-otp is-on">4</span><span className="ct-otp is-on">8</span><span className="ct-otp">2</span><span className="ct-otp" /></div>;
    case 'select':
    case 'combobox':
      return <div className="ct-stack ct-w-full">
        <div className="ct-field"><span className="ct-line ct-line--md" /><span className="ct-caret" /></div>
        <div className="ct-pop"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>
      </div>;
    case 'multi-select':
    case 'tag-input':
      return <div className="ct-field ct-row-tight">
        <span className="ct-chip ct-chip--accent" />
        <span className="ct-chip" />
        <span className="ct-chip ct-chip--muted">+2</span>
      </div>;
    case 'cascader':
      return <div className="ct-pop ct-cols-2">
        <div className="ct-stack-xs"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>
        <div className="ct-stack-xs"><span className="ct-pop-row" /><span className="ct-pop-row is-on" /></div>
      </div>;
    case 'slider':
      return <div className="ct-slider"><span className="ct-slider__fill" /><span className="ct-slider__thumb" /></div>;
    case 'color-picker':
      return <div className="ct-color">
        <span className="ct-color__swatch" />
        <div className="ct-color__grad" />
      </div>;
    case 'calendar':
    case 'date-picker':
      return <div className="ct-cal">
        <div className="ct-cal__head"><span className="ct-line ct-line--sm" /><span className="ct-dot" /></div>
        <div className="ct-cal__grid">{Array.from({ length: 14 }).map((_, i) => <span key={i} className={`ct-cal__cell${i === 8 ? ' is-on' : ''}`} />)}</div>
      </div>;
    case 'date-range-picker':
      return <div className="ct-cal">
        <div className="ct-cal__head"><span className="ct-line ct-line--md" /></div>
        <div className="ct-cal__grid">{Array.from({ length: 14 }).map((_, i) => <span key={i} className={`ct-cal__cell${i === 4 || i === 9 ? ' is-on' : i > 4 && i < 9 ? ' is-range' : ''}`} />)}</div>
      </div>;
    case 'time-picker':
      return <div className="ct-pop ct-cols-3">
        <div className="ct-stack-xs"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>
        <div className="ct-stack-xs"><span className="ct-pop-row" /><span className="ct-pop-row is-on" /></div>
        <div className="ct-stack-xs"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>
      </div>;
    case 'tree':
    case 'tree-select':
      return <div className="ct-stack-xs ct-w-full">
        <div className="ct-row-tight"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></div>
        <div className="ct-row-tight ct-indent-1"><span className="ct-dot" /><span className="ct-line ct-line--sm" /></div>
        <div className="ct-row-tight ct-indent-2"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></div>
      </div>;
    case 'transfer':
      return <div className="ct-row ct-w-full">
        <div className="ct-pop ct-flex-1"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>
        <span className="ct-transfer-mid">⇄</span>
        <div className="ct-pop ct-flex-1"><span className="ct-pop-row" /><span className="ct-pop-row is-on" /></div>
      </div>;
    case 'radio-group':
      return <div className="ct-row">
        <span className="ct-radio is-on" /><span className="ct-line ct-line--xs" />
        <span className="ct-radio" /><span className="ct-line ct-line--xs" />
      </div>;
    case 'checkbox':
    case 'checkbox-group':
      return <div className="ct-row">
        <span className="ct-check is-on" /><span className="ct-check is-half" /><span className="ct-check" />
      </div>;
    case 'switch':
      return <div className="ct-row">
        <span className="ct-switch is-on"><i /></span>
        <span className="ct-switch"><i /></span>
      </div>;
    case 'rate':
      return <div className="ct-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span><span>★</span><span className="is-off">★</span></div>;
    case 'upload':
      return <div className="ct-drop"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></div>;
    case 'tabs':
    case 'toggle-group':
      return <div className="ct-seg"><span className="ct-seg__item is-on" /><span className="ct-seg__item" /><span className="ct-seg__item" /></div>;
    case 'steps':
      return <div className="ct-steps">
        <span className="ct-step is-done" /><span className="ct-step-line is-done" />
        <span className="ct-step is-on" /><span className="ct-step-line" />
        <span className="ct-step" />
      </div>;
    case 'nav-menu':
      return <div className="ct-pop ct-w-nav">
        <span className="ct-pop-row is-on" />
        <span className="ct-pop-row ct-indent-1" />
        <span className="ct-pop-row" />
      </div>;
    case 'breadcrumb':
      return <div className="ct-row-tight">
        <span className="ct-line ct-line--xs" /><span className="ct-slash">/</span>
        <span className="ct-line ct-line--xs" /><span className="ct-slash">/</span>
        <span className="ct-line ct-line--sm ct-line--accent" />
      </div>;
    case 'pagination':
      return <div className="ct-row-tight">
        <span className="ct-sq ct-sq--xs" />
        <span className="ct-sq ct-sq--xs ct-sq--primary" />
        <span className="ct-sq ct-sq--xs" />
        <span className="ct-sq ct-sq--xs" />
      </div>;
    case 'command':
      return <div className="ct-pop ct-w-full">
        <div className="ct-row-tight"><span className="ct-line ct-line--md" /><span className="ct-kbd">⌘K</span></div>
        <span className="ct-pop-row is-on" />
      </div>;
    case 'progress':
      return <div className="ct-row ct-w-full">
        <span className="ct-ring" />
        <div className="ct-bar ct-flex-1"><span className="ct-bar__fill" /></div>
      </div>;
    case 'spin':
      return <span className="ct-spin" />;
    case 'skeleton':
      return <div className="ct-stack-xs ct-w-full"><span className="ct-skel ct-line--lg" /><span className="ct-skel ct-line--md" /></div>;
    case 'statistic':
      return <div className="ct-stat"><strong>99.4%</strong><span className="ct-chip ct-chip--success">+12%</span></div>;
    case 'sparkline':
      return <div className="ct-spark" aria-hidden="true">
        <span style={{ height: '35%' }} /><span style={{ height: '52%' }} /><span style={{ height: '42%' }} />
        <span className="is-on" style={{ height: '74%' }} /><span className="is-on" style={{ height: '94%' }} /><span className="is-on" style={{ height: '68%' }} />
      </div>;
    case 'timeline':
      return <div className="ct-tl">
        <div className="ct-tl-row"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></div>
        <div className="ct-tl-row"><span className="ct-dot ct-dot--success" /><span className="ct-line ct-line--lg" /></div>
        <div className="ct-tl-row"><span className="ct-dot" /><span className="ct-line ct-line--sm" /></div>
      </div>;
    case 'result':
      return <div className="ct-center-stack">
        <span className="ct-result-icon">✓</span>
        <span className="ct-line ct-line--md" />
      </div>;
    case 'image':
      return <div className="ct-img"><span className="ct-img__sun" /><span className="ct-img__hill" /></div>;
    case 'typography':
      return <div className="ct-stack-xs"><span className="ct-typo-h">Aa</span><span className="ct-line ct-line--lg" /></div>;
    case 'code-block':
      return <div className="ct-code">
        <div className="ct-code__head"><span className="ct-line ct-line--xs" /><span className="ct-dot ct-dot--success" /></div>
        <div className="ct-code__row"><span className="ct-line ct-line--md" /></div>
        <div className="ct-code__row is-add"><span className="ct-line ct-line--lg ct-line--accent" /></div>
        <div className="ct-code__row"><span className="ct-line ct-line--sm" /></div>
      </div>;
    case 'resizable':
      return <div className="ct-split">
        <span className="ct-split__pane is-a" />
        <span className="ct-split__handle" />
        <span className="ct-split__pane is-b" />
      </div>;
    case 'prompt-input':
      return <div className="ct-prompt">
        <span className="ct-prompt__badge" />
        <span className="ct-line ct-line--md" />
        <span className="ct-prompt__send" />
      </div>;
    case 'conversation':
      return <div className="ct-chat">
        <span className="ct-chat__msg is-user" />
        <span className="ct-chat__msg is-ai" />
      </div>;
    case 'reasoning-steps':
      return <div className="ct-stack-xs ct-w-full">
        <div className="ct-row-tight"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--md" /></div>
        <div className="ct-reason-body"><span className="ct-line ct-line--lg" /><span className="ct-line ct-line--sm" /></div>
      </div>;
    case 'plan-card':
      return <div className="ct-plan">
        <div className="ct-row-tight"><span className="ct-line ct-line--md" /><span className="ct-chip ct-chip--success" /></div>
        <div className="ct-plan__box"><span className="ct-line ct-line--lg" /><span className="ct-line ct-line--sm" /></div>
      </div>;
    case 'tool-call':
      return <div className="ct-box ct-stack-xs">
        <div className="ct-row-tight"><span className="ct-dot ct-dot--success" /><span className="ct-line ct-line--md" /><span className="ct-line ct-line--sm" /></div>
        <div className="ct-plan__box"><span className="ct-line ct-line--lg" /><span className="ct-line ct-line--md" /></div>
      </div>;
    case 'message-actions':
      return <div className="ct-row">
        <span className="ct-chip ct-chip--accent" />
        <span className="ct-dot ct-dot--info" />
        <span className="ct-dot ct-dot--success" />
        <span className="ct-dot ct-dot--warn" />
      </div>;
    case 'canvas-stage':
      return <div className="ct-frame">
        <span className="ct-frame__drawer" style={{ width: '14%' }} />
        <span className="ct-line ct-line--sm" style={{ position: 'absolute', top: 6, left: 8 }} />
        <span className="ct-line ct-line--md" style={{ position: 'absolute', right: 8, bottom: 8 }} />
      </div>;
    case 'floating-rail':
      return <div className="ct-row">
        <div className="ct-pop ct-stack-xs" style={{ width: 24, padding: 3 }}>
          <span className="ct-dot ct-dot--accent" />
          <span className="ct-dot ct-dot--info" />
          <span className="ct-dot ct-dot--warn" />
        </div>
        <div className="ct-stack-xs">
          <span className="ct-line ct-line--md" />
          <span className="ct-chip ct-chip--warn" />
        </div>
      </div>;
    case 'floating-panel':
      return <div className="ct-box ct-stack-xs">
        <div className="ct-row-tight"><span className="ct-line ct-line--md" /><span className="ct-dot ct-dot--accent" /></div>
        <div className="ct-plan__box"><span className="ct-line ct-line--lg" /><span className="ct-line ct-line--sm" /></div>
      </div>;
    case 'table':
    case 'data-table':
      return <div className="ct-table">
        <div className="ct-table__head"><span /><span /><span /></div>
        <div className="ct-table__row is-on"><span /><span /><span /></div>
        <div className="ct-table__row"><span /><span /><span /></div>
      </div>;
    case 'drawer':
      return <div className="ct-frame"><span className="ct-frame__drawer" /></div>;
    case 'dialog':
    case 'confirm-dialog':
      return <div className="ct-frame ct-frame--center"><span className="ct-frame__modal" /></div>;
    case 'badge':
      return <div className="ct-badge-demo"><span className="ct-sq" /><span className="ct-badge-sup">9+</span></div>;
    case 'avatar':
      return <div className="ct-avatars"><span className="ct-ava is-a" /><span className="ct-ava is-b" /><span className="ct-ava is-c">+3</span></div>;
    case 'status-badge':
    case 'tag':
      return <div className="ct-row"><span className="ct-chip ct-chip--accent" /><span className="ct-chip ct-chip--success" /><span className="ct-chip ct-chip--warn" /></div>;
    case 'kbd':
      return <div className="ct-row"><span className="ct-kbd" style={{ marginLeft: 0 }}>⌘</span><span className="ct-kbd" style={{ marginLeft: 0 }}>K</span></div>;
    case 'inline-alert':
      return <div className="ct-alert"><span className="ct-dot ct-dot--accent" /><span className="ct-line ct-line--lg" /></div>;
    case 'toast':
      return <div className="ct-toast"><span className="ct-dot ct-dot--success" /><span className="ct-line ct-line--md" /></div>;
    case 'empty':
      return <div className="ct-center-stack"><span className="ct-empty-ring" /><span className="ct-line ct-line--sm" /></div>;
    case 'theme':
    case 'config-provider':
      return <div className="ct-row">
        <span className="ct-dot ct-dot--accent" />
        <span className="ct-dot ct-dot--info" />
        <span className="ct-dot ct-dot--warn" />
        <span className="ct-dot ct-dot--success" />
      </div>;
    case 'separator':
      return <div className="ct-stack ct-w-full"><span className="ct-line ct-line--md" /><span className="ct-hr" /><span className="ct-line ct-line--sm" /></div>;
    case 'scroll-area':
      return <div className="ct-pop ct-scroll"><div className="ct-stack-xs ct-flex-1"><span className="ct-pop-row" /><span className="ct-pop-row" /><span className="ct-pop-row" /></div><span className="ct-scrollbar" /></div>;
    default:
      if (group === 'feedback') {
        return <div className="ct-pop ct-w-nav"><span className="ct-pop-row is-on" /><span className="ct-pop-row" /></div>;
      }
      if (group === 'fields') {
        return <div className="ct-stack-xs ct-w-full"><span className="ct-line ct-line--sm" /><div className="ct-field"><span className="ct-line ct-line--md" /></div></div>;
      }
      return <div className="ct-box ct-stack-xs"><span className="ct-line ct-line--md ct-line--accent" /><span className="ct-line ct-line--lg" /></div>;
  }
}

export function CatalogThumbnail({ id, group }: { id: string; group: ComponentGroupId }) {
  return <span className="catalog-card__thumb" aria-hidden="true">
    {renderThumb(id, group)}
  </span>;
}
