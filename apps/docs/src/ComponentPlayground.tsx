import { useMemo, useState, type ReactNode } from 'react';
import { Button, Input, Select, Slider, Switch, Theme } from '@radishintelligence/radish-ui-react';
import { RotateCcw } from 'lucide-react';
import type { Locale, Translate } from './model';
import { CopyButton } from './CopyButton';
import { basicPlaygrounds } from './playground/basic-specs';
import { enterprisePlaygrounds } from './playground/enterprise-specs';
import { extraPreviewPlaygrounds } from './playground/extra-preview-specs';
import { previewPlaygrounds } from './playground/preview-specs';
import { agentPlaygrounds } from './playground/agent-specs';
import { canvasPlaygrounds } from './playground/canvas-specs';
import { corePlaygrounds } from './playground/core-specs';
import type { PlaygroundSpec, PlaygroundState } from './playground/types';

const playgrounds: Record<string, PlaygroundSpec> = {
  ...basicPlaygrounds,
  ...corePlaygrounds,
  ...enterprisePlaygrounds,
  ...previewPlaygrounds,
  ...extraPreviewPlaygrounds,
  ...agentPlaygrounds,
  ...canvasPlaygrounds,
};

function highlightJsxSnippet(code: string): ReactNode[] {
  const tokenRegex = /(<\/?[A-Z][A-Za-z0-9.]*)|(\b[a-z][a-zA-Z0-9-]*)(?==|\s|\/?>)|("[^"]*")|(\{(?:[^{}]|\{[^{}]*\})*\})/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = tokenRegex.exec(code)) !== null) {
    if (match.index > lastIndex) nodes.push(code.slice(lastIndex, match.index));
    const [full, tag, attr, str, expr] = match;
    if (tag) {
      nodes.push(<span key={key++}>{tag.startsWith('</') ? '</' : '<'}</span>);
      nodes.push(<span key={key++} className="tok-t">{tag.replace(/^<\/?/, '')}</span>);
    } else if (attr) {
      nodes.push(<span key={key++} className="tok-a">{attr}</span>);
    } else if (str) {
      nodes.push(<span key={key++} className="tok-s">{str}</span>);
    } else if (expr) {
      nodes.push(<span key={key++} className="tok-n">{expr}</span>);
    } else {
      nodes.push(full);
    }
    lastIndex = match.index + full.length;
  }
  if (lastIndex < code.length) nodes.push(code.slice(lastIndex));
  return nodes;
}

export function hasComponentPlayground(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(playgrounds, id);
}

export function ComponentPlayground({ id, t, locale }: { id: string; t: Translate; locale: Locale }) {
  const spec = playgrounds[id];
  const [state, setState] = useState<PlaygroundState>(() => ({ ...(spec?.defaults ?? {}) }));
  const code = useMemo(() => (spec ? spec.formatCode(state) : ''), [spec, state]);

  if (!spec) return null;

  const update = (patch: Partial<PlaygroundState>) => {
    setState(prev => ({ ...prev, ...patch } as PlaygroundState));
  };
  const reset = () => setState({ ...spec.defaults });

  return <div className="doc-playground" data-playground={id}>
    <div className="doc-playground__body">
      <div className="doc-playground__stage">
        <div className="doc-playground__stage-bar">
          <span>{t('实时交互画布', 'Live interactive stage')}</span>
          <Button size="sm" variant="ghost" onClick={reset}>
            <RotateCcw size={13} aria-hidden="true" />{t('重置参数', 'Reset props')}
          </Button>
        </div>
        <Theme className="doc-playground__canvas">
          {spec.render(state, update, locale)}
        </Theme>
      </div>
      <div className="doc-playground__controls" aria-label={t('属性调试面板', 'Props inspector')}>
        <div className="doc-playground__controls-head">{t('实时属性', 'Props')}</div>
        <div className="doc-playground__controls-list">
          {spec.controls.map(control => {
            const label = t(control.zh, control.en);
            if (control.kind === 'select') {
              return <div className="doc-playground__field" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
                <Select
                  size="sm"
                  surface="filled"
                  label={label}
                  value={String(state[control.key])}
                  options={[...control.options]}
                  onValueChange={next => update({ [control.key]: next })}
                />
              </div>;
            }
            if (control.kind === 'boolean') {
              return <div className="doc-playground__field doc-playground__field--switch" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
                <Switch
                  checked={Boolean(state[control.key])}
                  aria-label={label}
                  onCheckedChange={next => update({ [control.key]: next })}
                />
              </div>;
            }
            if (control.kind === 'number') {
              return <div className="doc-playground__field" key={control.key}>
                <span className="doc-playground__field-label">{label}<code>{String(state[control.key])}</code></span>
                <Slider
                  label={label}
                  min={control.min}
                  max={control.max}
                  step={control.step ?? 1}
                  value={[Number(state[control.key])]}
                  onValueChange={next => update({ [control.key]: next[0] ?? control.min })}
                />
              </div>;
            }
            return <div className="doc-playground__field" key={control.key}>
              <span className="doc-playground__field-label">{label}<code>{control.key}</code></span>
              <Input
                aria-label={label}
                surface="filled"
                value={String(state[control.key])}
                onChange={event => update({ [control.key]: event.target.value })}
              />
            </div>;
          })}
        </div>
      </div>
    </div>
    <div className="doc-code doc-playground__code">
      <CopyButton text={code} label={t('复制演练代码', 'Copy playground JSX')} t={t} />
      <pre tabIndex={0}><code>{highlightJsxSnippet(code)}</code></pre>
    </div>
  </div>;
}
