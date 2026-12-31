import type { ComponentEntry } from './component-catalog.ts';
import type { PilotDoc } from './component-api-types.ts';
import { behaviorSourceLabels, behaviorTopicLabels } from './component-api-types.ts';
import type { Locale } from './model.ts';

function escapeCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function buildComponentAiContext(
  entry: Pick<ComponentEntry, 'id' | 'name' | 'status' | 'summary' | 'summaryEn'>,
  doc: Pick<PilotDoc, 'importCode' | 'api' | 'behavior'>,
  firstExample: { title: string; titleEn: string; code: string } | undefined,
  locale: Locale,
): string {
  const isEn = locale === 'en';
  const statusLabel = entry.status === 'preview'
    ? (isEn ? 'Preview (no real-page adoption yet)' : '预览（尚无真实页面采用）')
    : (isEn ? 'Internal stable' : '内部稳定');

  const lines: string[] = [
    `# RadishUI · ${entry.name} (\`${entry.id}\`)`,
    '',
    `- **${isEn ? 'Status' : '状态'}**: ${statusLabel}`,
    `- **${isEn ? 'Summary' : '摘要'}**: ${isEn ? entry.summaryEn : entry.summary}`,
    '',
    `## ${isEn ? 'Import' : '导入'}`,
    '',
    '```tsx',
    doc.importCode.trim(),
    '```',
    '',
    `## ${isEn ? 'Props' : 'API 契约'}`,
    '',
    isEn
      ? '| Component | Prop | Type | Default | Required | Description |'
      : '| 组件 | 属性 | 类型 | 默认值 | 必填 | 说明 |',
    '| --- | --- | --- | --- | --- | --- |',
  ];

  for (const row of doc.api) {
    const comp = row.component ? `\`${row.component}\`` : `\`${entry.name}\``;
    const def = row.defaultValue ? `\`${escapeCell(row.defaultValue)}\`` : '—';
    const req = row.required ? (isEn ? 'Yes' : '是') : (isEn ? 'No' : '否');
    const desc = escapeCell(isEn ? row.descriptionEn : row.description);
    lines.push(`| ${comp} | \`${row.name}\` | \`${escapeCell(row.type)}\` | ${def} | ${req} | ${desc} |`);
  }

  lines.push('', `## ${isEn ? 'Behavior & Accessibility' : '行为与可访问性'}`, '');
  for (const item of doc.behavior) {
    const topic = isEn ? behaviorTopicLabels[item.topic].en : behaviorTopicLabels[item.topic].zh;
    const source = isEn ? behaviorSourceLabels[item.source].en : behaviorSourceLabels[item.source].zh;
    lines.push(`- **${topic}** (${source}): ${isEn ? item.textEn : item.text}`);
  }

  lines.push(
    '',
    `## ${isEn ? 'Design & Composition Guardrails' : '设计与组合约束'}`,
    '',
    isEn
      ? '- Consume `--rd-*` semantic tokens and keep component styles inside `@layer radish`; avoid hard-coded hex colors or decorative gradients.'
      : '- 消费 `--rd-*` 语义 token，组件样式位于 `@layer radish` 内；避免硬编码色值或装饰渐变。',
    isEn
      ? '- Follow DR-18: keep labels self-explanatory and omit hint/description unless it clarifies a rule, format, or consequence.'
      : '- 遵循 DR-18：标签已自明时不补辅助说明，仅在需交代规则、格式或后果时填写 hint/description。',
    isEn
      ? '- Keep at most one primary button per local action area; do not mix brand colors with success/danger semantic states.'
      : '- 同一局部操作区至多一个主操作按钮；品牌色与成功/危险状态色保持解耦。',
  );

  if (firstExample) {
    lines.push(
      '',
      `## ${isEn ? 'Minimal Example' : '最小示例'} (${isEn ? firstExample.titleEn : firstExample.title})`,
      '',
      '```tsx',
      firstExample.code.trim(),
      '```',
    );
  }

  return lines.join('\n') + '\n';
}
