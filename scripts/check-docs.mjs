import { createHash } from 'node:crypto';
import { posix as path } from 'node:path';

// These are the only pre-standard documents still missing metadata. An edit
// retires the exception: a reused path alone must not exempt a replacement.
const legacy = new Map([
  ['docs/design/components/first-batch.md', 'fb52165109fe7380e6fe365928954738d28c4767317018ed0e181bfb0fdcb8cd'],
  ['docs/design/foundations/01-principles.md', 'b7ff9c3c3c2a6c3ba4dd6f50bc32f74c52675205b4c9fd5b6b5407eedfb63b1b'],
  ['docs/design/foundations/07-layout-platforms.md', 'd7003b521e35f1f3454fe806333ff20d559f0154ca9b26da0bf80866eed4f635'],
  ['docs/design/foundations/09-adoption.md', '7c97f0ae92028d59def883d182696a3d07f086003cccd11fe48aefcb5195f0b1'],
  ['docs/design/foundations/10-migration-playbook.md', 'c7d1277c1b140fb7f8ba37da0f3e603a7c8d949cd944a524eecfd0fb6b43b529'],
  ['docs/design/patterns/modern-rounded-v1.md', 'c1471dbeaaf73a3a593f6583ac18eb6c57a06cbabec8bd024e56142846f5b7b0'],
  ['docs/design/patterns/workbench-v1.md', '0d25498d771e84573ff9db498269cadc62c7a7e52662dd5558c0a721080b9e0c'],
  ['docs/design/references/shadcn-material3-audit.md', '5ba7c5bfedae83a92f27b2ab5af47a051efb23488b3b31a6e6dd7f6ee97fd594'],
  ['docs/design/sources/2026-11-03-centralization.md', 'b9b3882dc3e456cbb8e95b932602439fbfcde828634822729a92068135476464'],
  ['docs/devlogs/2026-W45.md', '54ce9b018874e01fc571200c4a8c5975e7c754cfd39fc5627c0ff6c6925b5fe3'],
  ['docs/devlogs/2026-W46.md', 'a2095411d5657f9413ff0336e6693b5ed79c5ea91129628438164146f15be743'],
  ['docs/devlogs/2026-W47.md', 'ac7d4aac1bf3ee976ca4322cc165a8f46ed2c2623c37c9806c257930c89c8751'],
  ['docs/devlogs/2026-W48.md', '226f2721286f102e3921116974f09b4d465e7ec9c7424a3f289fecbea5c1f035'],
  ['docs/devlogs/2026-W49.md', '53d805f369a03af957e44c4e5e19428c16541883e9a974633e0eaa876b3684d2'],
  ['docs/devlogs/2026-W50.md', '28c08af58f68e9dac81e65e3c9ca3c75fa824cb2d0ecbcdf2b9f5e1b580989fd'],
  ['docs/devlogs/2026-W51.md', '02bc5732a8d311c567c8a8beef083bf7e0338df1a2bdb9db62a236a6fc726c73'],
  ['docs/planning/2026-12-12-history.md', 'b98aad96cf35fb735b3108da73927b8a9ec5b5cbf9f7972e19cfe03cd2c42270'],
]);

export function requiresMetadata(file, source) {
  if (!file.startsWith('docs/') || /^(?:README|CHANGELOG|AGENTS|CLAUDE|SKILL)\.md$/.test(path.basename(file))) return false;
  if (file.startsWith('docs/third-party/')) return false;
  return !legacy.has(file) || legacy.get(file) !== createHash('sha256').update(source).digest('hex');
}

// Keep source line numbers and ignore the contents of fenced examples.
function proseLines(source) {
  let fence;
  return source.split('\n').map(line => {
    if (fence) {
      if (fence.test(line)) fence = undefined;
      return '';
    }
    const start = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (!start) return line;
    fence = new RegExp('^ {0,3}' + start[1][0] + '{' + start[1].length + ',}\\s*$');
    return '';
  });
}

function links(line) {
  const text = line.replace(/(`+)(?!`).*?\1(?!`)/g, 'code');
  const targets = [...text.matchAll(/!?\[[^\]\n]*\]\((<[^>]+>|[^\s)]+)(?:\s+["'][^\n]*?["'])?\)/g)].map(match => match[1]);
  const definition = /^ {0,3}\[[^\]\n]+\]:\s*(<[^>]+>|\S+)/.exec(text);
  if (definition) targets.push(definition[1]);
  return targets.map(target => target.replace(/^<|>$/g, ''));
}

export function markdownTargets(source) {
  return proseLines(source).flatMap(links);
}

function slug(heading) {
  return heading.trim().replace(/ +#+$/, '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').replaceAll(' ', '-');
}

function anchors(file, lines, result) {
  const ids = new Set();
  for (const [n, line] of lines.entries()) {
    const heading = /^ {0,3}#{1,6}\s+(.+)/.exec(line);
    if (heading) {
      const base = slug(heading[1]);
      let id = base;
      for (let i = 1; ids.has(id); i++) id = base + '-' + i;
      ids.add(id);
    }
    for (const [, id] of line.replace(/`[^`]*`/g, '').matchAll(/<a\s+(?:name|id)=["']([^"']+)["']/gi)) {
      result.check(!ids.has(id), `${file}:${n + 1} 重复锚点 #${id}`);
      ids.add(id);
    }
  }
  return ids;
}

// In GFM tables even a pipe within inline code needs to be escaped.
function cells(line) {
  if (!line.includes('|')) return [];
  const parts = line.trim().split(/(?<!\\)\|/);
  if (parts[0] === '') parts.shift();
  if (parts.at(-1) === '') parts.pop();
  return parts.map(part => part.trim());
}

function tables(file, lines, result) {
  const found = [];
  let section = '';
  for (let i = 1; i < lines.length; i++) {
    if (lines[i - 1].startsWith('## ')) section = lines[i - 1].slice(3).trim();
    const separator = cells(lines[i]);
    if (!separator.length || !separator.every(part => /^:?-+:?$/.test(part))) continue;
    const header = cells(lines[i - 1]);
    if (!header.length) continue;
    const rows = [];
    for (let n = i; n < lines.length && lines[n].includes('|'); n++) {
      const values = cells(lines[n]);
      const at = `${file}:${n + 1}`;
      result.check(values.length === header.length, `${at} 表格应有 ${header.length} 列，实际 ${values.length} 列`);
      if (n !== i) rows.push({ values, at });
    }
    found.push({ section, header, rows });
    i += rows.length;
  }
  return found;
}

function localTarget(file, target) {
  const [url, fragment] = target.split(/#(.*)/s);
  const name = decodeURIComponent(url.split('?')[0]);
  return {
    file: path.isAbsolute(name) ? name : name ? path.join(path.dirname(file), name) : file,
    fragment: fragment ? decodeURIComponent(fragment) : '',
  };
}

function checkLinks(pages, exists, result) {
  for (const [file, page] of pages) {
    for (const [i, line] of page.lines.entries()) {
      for (const target of links(line)) {
        if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
        const at = `${file}:${i + 1}`;
        let dest;
        try { dest = localTarget(file, target); }
        catch {
          result.errors.push(`${at} 无效链接编码 ${target}`);
          continue;
        }
        if (dest.file === '..' || dest.file.startsWith('../') || path.isAbsolute(dest.file)) {
          result.errors.push(`${at} 链接超出仓库 ${target}`);
        } else if (!exists(dest.file)) {
          result.errors.push(`${at} 无效相对链接 ${target}`);
        } else if (dest.fragment && dest.file.endsWith('.md')) {
          result.check(pages.get(dest.file)?.ids.has(dest.fragment), `${at} 无效章节 ${target}`);
        }
      }
    }
  }
}

const topics = 'docs/planning/topics.md';
const current = 'docs/planning/current.md';
const code = /^[FCEG]-\d{2}$/;

function checkPlanning(pages, result) {
  const owners = new Map();
  const assigned = new Set();
  const supporting = [];
  for (const { section, header, rows } of pages.get(topics)?.tables ?? []) {
    const primary = header[0] === '子专题';
    if (!primary && header[1] !== '主责编号') continue;
    for (const { values, at } of rows) {
      const id = primary ? values[0]?.split(/\s/)[0] : values[1];
      const targets = links(values[primary ? 1 : 0] ?? '');
      if (!code.test(id) || targets.length !== 1) {
        result.errors.push(`${at} 需要有效专题编号及唯一资料链接`);
        continue;
      }
      const dest = localTarget(topics, targets[0]).file;
      result.check(pages.has(dest), `${at} 专题入口必须是仓内文档 ${dest}`);
      result.check(!assigned.has(dest), `${at} 重复归属 ${dest}`);
      assigned.add(dest);
      if (primary) {
        const title = pages.get(dest)?.lines.find(line => line.startsWith('# '));
        const declared = /^# ([FCEG]-\d{2})(?:\s|：|$)/.exec(title ?? '')?.[1];
        result.check(!declared || declared === id, `${at} ${id} 与主责文档标题 ${declared} 不符`);
        result.check(section.startsWith(id[0] + '：'), `${at} ${id} 与所属大专题不符`);
        result.check(!owners.has(id), `${at} 重复专题编号 ${id}`);
        owners.set(id, dest);
      } else {
        supporting.push({ id, at });
      }
    }
  }
  for (const { id, at } of supporting) result.check(owners.has(id), `${at} 未登记主责编号 ${id}`);
  for (const file of pages.keys()) {
    if (file.startsWith('docs/features/') && !file.endsWith('/README.md')) {
      result.check(assigned.has(file), `${topics} 缺少专题归属 ${file}`);
    }
  }
  const schedule = pages.get(current)?.tables.filter(table => table.section === '接下来的事项') ?? [];
  result.check(schedule.length === 1, `${current} 需要唯一的「接下来的事项」调度表`);
  for (const { values, at } of schedule[0]?.rows ?? []) {
    const first = /^\[([^\]]+)\]\(([^)]+)\)/.exec(values[1] ?? '');
    if (!first || !owners.has(first[1])) {
      result.errors.push(`${at} 调度项须以已登记的主责专题链接开头`);
      continue;
    }
    const dest = localTarget(current, first[2]).file;
    result.check(owners.get(first[1]) === dest, `${at} 调度链接与 ${first[1]} 的主责入口不符`);
    const fields = pages.get(dest)?.fields;
    const active = ['living', 'normative'].includes(fields?.maintenance) && fields.authority !== 'reference'
      && !/^docs\/(?:archive|deprecated|reference|third-party)\//.test(dest);
    result.check(active, `${at} 调度入口不能使用冻结或参考资料 ${dest}`);
  }
}

export function checkDocuments(sources, exists, result) {
  const pages = new Map();
  for (const [file, { source, fields }] of sources) {
    if (requiresMetadata(file, source)) {
      result.check(fields && Object.hasOwn(fields, 'maintenance'), `${file} 缺少有效的 frontmatter maintenance`);
    }
    const lines = proseLines(source);
    pages.set(file, { fields, lines, ids: anchors(file, lines, result), tables: tables(file, lines, result) });
  }
  checkLinks(pages, exists, result);
  result.run(() => checkPlanning(pages, result));
}
