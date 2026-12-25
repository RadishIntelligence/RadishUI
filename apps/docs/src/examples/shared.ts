import { type TreeNode } from '@radishintelligence/radish-ui-react';

export const typeOptions = [
  { value: 'document', label: '文档' },
  { value: 'checklist', label: '清单' },
  { value: 'example', label: '范例' },
];

export const repoTreeNodes: readonly TreeNode[] = [
  {
    key: 'packages',
    label: 'packages',
    children: [
      {
        key: 'react',
        label: 'react',
        children: [
          { key: 'tree', label: 'Tree.tsx' },
          { key: 'data-table', label: 'DataTable.tsx' },
          { key: 'transfer', label: 'Transfer.tsx' },
        ],
      },
      {
        key: 'tokens',
        label: 'tokens',
        children: [
          { key: 'tokens-json', label: 'tokens.json' },
          { key: 'legacy-css', label: 'legacy.css（只读）', disabled: true },
        ],
      },
    ],
  },
  {
    key: 'docs',
    label: 'docs',
    children: [
      { key: 'roadmap', label: 'roadmap.md' },
      { key: 'current', label: 'current.md' },
    ],
  },
];
