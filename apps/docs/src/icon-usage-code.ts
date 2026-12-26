/** 图标参考页使用方式示例源码；由 `scripts/generate-code.mjs` 在构建期生成语法高亮。 */
export const iconUsageCode = {
  zh: `import { Search, RefreshCw } from 'lucide-react';
import { IconButton } from '@radishintelligence/radish-ui-react';

// 随文字使用（纯装饰图标对辅助技术隐藏）
<Search size={16} aria-hidden="true" />

// 纯图标按钮（必须通过 label 提供可访问名称）
<IconButton label="刷新"><RefreshCw size={18} aria-hidden="true" /></IconButton>`,
  en: `import { Search, RefreshCw } from 'lucide-react';
import { IconButton } from '@radishintelligence/radish-ui-react';

// Beside text (hide decorative icons from assistive tech)
<Search size={16} aria-hidden="true" />

// Icon-only button (always supply an accessible label)
<IconButton label="Refresh"><RefreshCw size={18} aria-hidden="true" /></IconButton>`,
} as const;
