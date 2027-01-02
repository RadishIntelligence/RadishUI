export type Page = 'overview' | 'resources' | 'settings' | 'document' | 'components' | 'patterns' | 'foundations' | 'platforms' | 'changelog' | 'icons' | 'search' | 'playground' | 'assistant';
export type Translate = (chinese: string, english: string) => string;
/** 站点语言；页面级 `t()` 与字符串型英文数据共用同一取值。 */
export type Locale = 'zh-CN' | 'en';
export interface Preferences {
  theme: 'light' | 'dark' | 'system';
  locale: Locale;
  density: 'compact' | 'standard' | 'spacious';
  fontSize: 'small' | 'standard' | 'large';
  showToc: boolean;
  lineHeight: 'standard' | 'relaxed';
  notifications: boolean;
  /** 资源库每页条数；5–50 的整数，默认 20。 */
  pageSize: number;
}
export type PreferencesV2 = Omit<Preferences, 'pageSize'>;
export const defaultPreferences: Preferences = {
  theme: 'system', locale: 'zh-CN', density: 'standard', fontSize: 'standard',
  showToc: true, lineHeight: 'standard', notifications: true, pageSize: 20,
};
export type ResourceKind = 'document' | 'spec' | 'checklist' | 'example';
export type ResourceStatus = 'ready' | 'draft' | 'readonly';
export interface ResourceAttachment {
  id: string; name: string; size: number; type: string;
}
export interface Resource {
  id: string; name: string; kind: ResourceKind; status: ResourceStatus;
  summary: string; creator: string; updatedAt: string; version: string; tags: string[];
  /** 本地读取的附件元数据；未选择附件时省略，旧数据保持兼容。 */
  attachments?: ResourceAttachment[];
}
export const resourceTagLimits = { count: 8, length: 40 } as const;
export const resourceAttachmentLimits = { count: 3, size: 2 * 1024 * 1024, nameLength: 200 } as const;
export const resourceAttachmentExtensions = ['.md', '.txt', '.pdf'] as const;

/** 附件选择规则；只接收名称与大小，返回稳定错误键，由页面负责文案。 */
export function attachmentError(file: { name: string; size: number }, current: readonly { name: string }[]): 'count' | 'type' | 'size' | 'duplicate' | undefined {
  if (current.length >= resourceAttachmentLimits.count) return 'count';
  if (current.some(item => item.name === file.name)) return 'duplicate';
  const dot = file.name.lastIndexOf('.');
  const extension = dot === -1 ? '' : file.name.slice(dot).toLowerCase();
  if (!(resourceAttachmentExtensions as readonly string[]).includes(extension)) return 'type';
  if (!Number.isFinite(file.size) || file.size < 0 || file.size > resourceAttachmentLimits.size) return 'size';
  return undefined;
}
export interface Article { title: string; body: string; updatedAt: string }
export type ArticleBlock = { type: 'heading'; level: 2 | 3; text: string; id: string }
  | { type: 'paragraph' | 'callout'; text: string };

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const isDate = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));
const oneOf = (value: unknown, values: readonly string[]): value is string => typeof value === 'string' && values.includes(value);
function hasPreferenceFields(value: Record<string, unknown>) {
  return oneOf(value.theme, ['light', 'dark', 'system']) && oneOf(value.locale, ['zh-CN', 'en'])
    && oneOf(value.fontSize, ['small', 'standard', 'large']) && oneOf(value.lineHeight, ['standard', 'relaxed'])
    && ['showToc', 'notifications'].every(key => typeof value[key] === 'boolean');
}
export function isPreferencesV2(value: unknown): value is PreferencesV2 {
  return isRecord(value) && hasPreferenceFields(value) && oneOf(value.density, ['compact', 'standard', 'spacious']);
}
export function isPreferences(value: unknown): value is Preferences {
  if (!isPreferencesV2(value)) return false;
  const pageSize = (value as { pageSize?: unknown }).pageSize;
  return Number.isInteger(pageSize) && (pageSize as number) >= 5 && (pageSize as number) <= 50;
}
export interface LegacyPreferences extends Omit<PreferencesV2, 'density'> { density: 'compact' | 'comfortable' | 'spacious' }
export function isLegacyPreferences(value: unknown): value is LegacyPreferences {
  return isRecord(value) && hasPreferenceFields(value) && oneOf(value.density, ['compact', 'comfortable', 'spacious']);
}
export function migratePreferencesV2(value: PreferencesV2): Preferences {
  return { ...value, pageSize: defaultPreferences.pageSize };
}
export function migratePreferences(value: LegacyPreferences): Preferences {
  return { ...value, density: value.density === 'compact' ? 'standard' : 'spacious', pageSize: defaultPreferences.pageSize };
}
export function isResource(value: unknown): value is Resource {
  return isRecord(value) && typeof value.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value.id)
    && typeof value.name === 'string' && value.name.trim().length > 0 && value.name.length <= 120
    && oneOf(value.kind, ['document', 'spec', 'checklist', 'example'])
    && oneOf(value.status, ['ready', 'draft', 'readonly']) && isDate(value.updatedAt)
    && typeof value.summary === 'string' && value.summary.length <= 1000 && typeof value.creator === 'string' && value.creator.length <= 120
    && typeof value.version === 'string' && value.version.length <= 40 && Array.isArray(value.tags) && value.tags.length <= resourceTagLimits.count
    && value.tags.every(tag => typeof tag === 'string' && tag.length <= resourceTagLimits.length)
    && hasValidAttachments(value as unknown as Resource);
}
function isAttachment(value: unknown): value is ResourceAttachment {
  return isRecord(value) && typeof value.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value.id)
    && typeof value.name === 'string' && value.name.trim().length > 0 && value.name.length <= resourceAttachmentLimits.nameLength
    && typeof value.size === 'number' && Number.isFinite(value.size) && value.size >= 0 && value.size <= resourceAttachmentLimits.size
    && typeof value.type === 'string' && value.type.length <= 120;
}
function hasValidAttachments(value: Resource) {
  if (value.attachments === undefined) return true;
  return Array.isArray(value.attachments) && value.attachments.length <= resourceAttachmentLimits.count
    && value.attachments.every(isAttachment)
    && new Set(value.attachments.map(item => item.name)).size === value.attachments.length;
}
export function isResources(value: unknown): value is Resource[] {
  return Array.isArray(value) && value.length <= 500 && value.every(isResource)
    && new Set(value.map(item => item.id)).size === value.length;
}
export function isArticle(value: unknown): value is Article {
  return isRecord(value) && typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 120
    && typeof value.body === 'string' && value.body.length <= 50000 && isDate(value.updatedAt);
}
export function isArticles(value: unknown): value is Record<string, Article> {
  return isRecord(value) && Object.keys(value).length <= 500
    && Object.entries(value).every(([key, article]) => /^[a-zA-Z0-9-]{1,80}$/.test(key) && isArticle(article));
}

export function appendResourceTags(current: readonly string[], draft: string) {
  const tags = [...current];
  const seen = new Set(current.map(tag => tag.toLowerCase()));
  for (const part of draft.split(/[,，]/)) {
    const tag = part.trim();
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;
    if (tag.length > resourceTagLimits.length) return { error: 'length' } as const;
    if (tags.length >= resourceTagLimits.count) return { error: 'count' } as const;
    tags.push(tag);
    seen.add(key);
  }
  return { tags } as const;
}

export function resourceTagError(error: 'length' | 'count', t: Translate) {
  return error === 'length'
    ? t(`请将每个标签缩短到 ${resourceTagLimits.length} 个字符以内。`, `Shorten each tag to ${resourceTagLimits.length} characters or fewer.`)
    : t(`请将标签总数减到 ${resourceTagLimits.count} 个以内。`, `Keep at most ${resourceTagLimits.count} tags.`);
}

export function filterResources(
  resources: readonly Resource[],
  query: string,
  kind: string,
  status: string,
  updatedRange?: readonly [string, string] | null,
  tags?: readonly string[],
): Resource[] {
  const search = query.trim().toLocaleLowerCase();
  return resources.filter(item => {
    if (kind !== 'all' && item.kind !== kind) return false;
    if (status !== 'all' && item.status !== status) return false;
    if (updatedRange) {
      const day = item.updatedAt.slice(0, 10);
      if (day < updatedRange[0] || day > updatedRange[1]) return false;
    }
    if (tags && tags.length > 0 && !tags.some(tag => item.tags.includes(tag))) return false;
    return !search || `${item.name} ${item.summary} ${item.tags.join(' ')}`.toLocaleLowerCase().includes(search);
  });
}
export function pageCount(count: number, size: number) { return Math.max(1, Math.ceil(count / Math.max(1, size))); }
export function parseArticle(body: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => { if (paragraph.length) { blocks.push({ type: 'paragraph', text: paragraph.join('\n') }); paragraph = []; } };
  for (const line of body.replace(/\r\n?/g, '\n').split('\n')) {
    const heading = /^(#{2,3})\s+(.+)$/.exec(line);
    if (heading) { flush(); blocks.push({ type: 'heading', level: heading[1].length as 2 | 3, text: heading[2].trim(), id: `section-${blocks.length}` }); }
    else if (line.startsWith('> ')) { flush(); blocks.push({ type: 'callout', text: line.slice(2) }); }
    else if (line.trim() === '') flush();
    else paragraph.push(line);
  }
  flush();
  return blocks;
}
export function parseRoute(hash: string): { page: Page; resourceId?: string; section?: string; componentId?: string; componentSection?: string; patternId?: string; patternSection?: string; catalog?: boolean } {
  const parts = hash.replace(/^#\/?/, '').split('/');
  const page: Page = parts[0] === 'overview' || parts[0] === ''
    ? 'overview'
    : parts[0] === 'components'
      ? 'components'
      : parts[0] === 'patterns'
        ? 'patterns'
        : parts[0] === 'foundations'
          ? 'foundations'
          : parts[0] === 'platforms'
            ? 'platforms'
            : parts[0] === 'changelog'
              ? 'changelog'
              : parts[0] === 'icons'
                ? 'icons'
                : parts[0] === 'search'
                  ? 'search'
                  : parts[0] === 'playground'
                    ? 'playground'
                    : parts[0] === 'assistant'
                      ? 'assistant'
                      : parts[0] === 'resources'
                      ? 'resources'
                      : parts[0] === 'settings'
                        ? 'settings'
                        : parts[0] === 'document'
                          ? 'document'
                          : 'overview';
  // `#/components` used to be the single-page reference; it now resolves to the catalog
  // route and App rewrites the hash so old links keep working without a second page.
  if (parts[0] === 'catalog' || (parts[0] === 'components' && !parts[1])) return { page: 'components', resourceId: undefined, section: undefined, catalog: true };
  const componentId = page === 'components' && parts[1] && /^[a-z0-9-]+$/.test(parts[1]) ? parts[1] : undefined;
  const patternId = page === 'patterns' && parts[1] && /^[a-z0-9-]+$/.test(parts[1]) ? parts[1] : undefined;
  const route = { page, resourceId: page === 'document' && parts[1] && /^[a-zA-Z0-9-]+$/.test(parts[1]) ? parts[1] : undefined,
    section: page === 'document' && /^section-\d+$/.test(parts[2] ?? '') ? parts[2] : undefined };
  // Component and pattern pages keep the documentation section in the hash so a link to
  // a section can be shared and restored on reload.
  const componentSection = componentId && /^doc-[a-z-]+$/.test(parts[2] ?? '') ? parts[2] : undefined;
  const patternSection = patternId && /^doc-[a-z-]+$/.test(parts[2] ?? '') ? parts[2] : undefined;
  if (patternId) return { ...route, patternId, ...(patternSection ? { patternSection } : {}) };
  return componentId ? { ...route, componentId, ...(componentSection ? { componentSection } : {}) } : route;
}
export function kindLabel(kind: ResourceKind, t: Translate) {
  return { document: t('文档', 'Document'), spec: t('规范', 'Guideline'), checklist: t('清单', 'Checklist'), example: t('范例', 'Example') }[kind];
}
export function statusLabel(status: ResourceStatus, t: Translate) {
  return { ready: t('已就绪', 'Ready'), draft: t('草稿', 'Draft'), readonly: t('只读', 'Read only') }[status];
}
export function formatDate(value: string, locale: Preferences['locale']) {
  return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}
