import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { Translate } from './model';

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

export function CopyButton({ text, label, t }: { text: string; label: string; t: Translate }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => { if (timer.current !== undefined) window.clearTimeout(timer.current); }, []);

  async function onCopy() {
    try {
      await copyText(text);
      setCopied(true);
      if (timer.current !== undefined) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return <button type="button" className={`doc-copy${copied ? ' is-copied' : ''}`} onClick={onCopy}
    aria-label={copied ? t('已复制', 'Copied') : label}
    title={copied ? t('已复制', 'Copied') : t('复制代码', 'Copy code')}
    data-copied={copied ? 'true' : undefined}>
    <span className="doc-copy__icon doc-copy__icon--copy" aria-hidden="true"><Copy size={15} /></span>
    <span className="doc-copy__icon doc-copy__icon--check" aria-hidden="true"><Check size={15} /></span>
    <span className="sr-only" aria-live="polite">{copied ? t('代码已复制到剪贴板', 'Code copied to the clipboard') : ''}</span>
  </button>;
}
