// @fuyeor/reference-generator/src/index.ts
import fs from 'node:fs';
import path from 'node:path';
import { extractH1Title } from './util/markdown.ts';
import { getGitMetadata } from './util/git.ts';
import { root } from './constant.ts';
import type { ModuleIndexItem, NavNode } from './constant.ts';

type LocalizedValue = string | Record<string, string>;

/**
 * 导航节点契约（structure.json 的 navigation 元素）：
 * - slug：必填，字符串
 * - title：可选。字符串表示所有语言共用；对象表示按 locale 内联
 * - navigation：可选。若存在必须是数组；省略或空数组视为叶子节点
 */
interface RawNavNode {
  slug: string;
  title?: LocalizedValue;
  navigation?: RawNavNode[];
}

/**
 * 模块结构契约（structure.json）：
 * - title：可选。字符串或按 locale 内联；缺失时回退为模块名
 * - description：可选。字符串或按 locale 内联；缺失时回退为空字符串
 * - navigation：可选。若存在必须是数组；缺失视为空导航
 */
interface RawModuleStructure {
  title?: LocalizedValue;
  description?: LocalizedValue;
  navigation?: RawNavNode[];
}

/** Resolves a localized value with a deterministic fallback. */
function resolveLocalizedValue(
  value: LocalizedValue | undefined,
  locale: string,
  fallback: string,
): string {
  if (typeof value === 'string') return value;
  return value?.[locale] || fallback;
}

/** Recursively compiles a localized navigation tree, skipping untranslated nodes. */
function compileNavigation(
  nodes: RawNavNode[],
  bookDir: string,
  accumulatedPath: string,
  locale: string,
): NavNode[] {
  const result: NavNode[] = [];

  for (const node of nodes) {
    const nodePath = path.join(accumulatedPath, node.slug);

    if (Array.isArray(node.navigation)) {
      const nav = compileNavigation(node.navigation, bookDir, nodePath, locale);

      if (nav.length === 0) continue; // 空目录跳过，不生成节点

      result.push({
        slug: node.slug,
        title: resolveLocalizedValue(node.title, locale, node.slug),
        navigation: nav,
      });
      continue;
    }

    const mdFilePath = path.join(bookDir, nodePath, `${locale}.ffm`);

    if (!fs.existsSync(mdFilePath)) {
      // 缺翻译文件 → warn 后跳过，不生成节点
      console.warn(
        `    ⚠️  Localization file missed: ${path.relative(bookDir, mdFilePath)}`,
      );
      continue;
    }

    result.push({
      slug: node.slug,
      title: extractH1Title(mdFilePath),
      navigation: [], // 显式空数组
    });
  }

  return result;
}

/** Recursively writes index.json metadata for directories containing Markdown. */
function scanAndBuildDocMeta(directory: string, contentRoot: string): void {
  const entries = fs
    .readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name));
  const mdFiles = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.ffm'))
    .map((entry) => entry.name);

  if (mdFiles.length > 0) {
    const docMeta: Record<string, unknown> = {};

    for (const mdFile of mdFiles) {
      const locale = mdFile.replace(/\.ffm$/, '');
      const fullMdPath = path.join(directory, mdFile);
      const gitMeta = getGitMetadata(fullMdPath);
      const extractedTitle = extractH1Title(fullMdPath);

      docMeta[locale] = {
        title: extractedTitle,
        updated: gitMeta.updated,
        author: gitMeta.author,
      };
    }

    const metaOutPath = path.join(directory, 'index.json');
    fs.writeFileSync(metaOutPath, JSON.stringify(docMeta, null, 2), 'utf-8');
    console.log(
      `    ✅  Generated: ${path.relative(contentRoot, metaOutPath)}`,
    );
  }

  for (const entry of entries) {
    if (entry.isDirectory()) {
      scanAndBuildDocMeta(path.join(directory, entry.name), contentRoot);
    }
  }
}

/** Resolves all modules or validates a requested module name. */
export function resolveModules(
  contentRoot: string = root.content,
  moduleName?: string,
): string[] {
  if (!fs.existsSync(contentRoot)) {
    throw new Error(`Cannot find content directory: ${contentRoot}`);
  }

  const modules = fs
    .readdirSync(contentRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));

  if (!moduleName) {
    return modules;
  }

  if (!modules.includes(moduleName)) {
    throw new Error(`Cannot find content module: ${moduleName}`);
  }

  return [moduleName];
}

/** Generates the localized module index used by the home page. */
export function buildModuleIndex(
  contentRoot: string = root.content,
  locales: readonly string[] = ['en', 'zh-hans'],
  validLocale?: ReadonlyMap<string, ReadonlySet<string>>, // 过滤无效 locale 的模块
): void {
  const modules = resolveModules(contentRoot);
  const entries: Array<{
    module: string;
    source: RawModuleStructure;
  }> = [];

  for (const moduleName of modules) {
    const structureSourcePath = path.join(
      contentRoot,
      moduleName,
      'structure.json',
    );

    if (!fs.existsSync(structureSourcePath)) {
      console.warn(
        `    ⚠️  Module [${moduleName}] is missing the source "structure.json", omitted from index.`,
      );
      continue;
    }

    entries.push({
      module: moduleName,
      source: JSON.parse(
        fs.readFileSync(structureSourcePath, 'utf-8'),
      ) as RawModuleStructure,
    });
  }

  const collator = new Intl.Collator('en', { sensitivity: 'base' });
  entries.sort((left, right) => {
    const titleOrder = collator.compare(
      resolveLocalizedValue(left.source.title, 'en', left.module),
      resolveLocalizedValue(right.source.title, 'en', right.module),
    );
    return titleOrder || left.module.localeCompare(right.module);
  });

  for (const locale of locales) {
    // 按 validLocale 过滤：该语言下无有效导航的模块不列入 index
    const index: ModuleIndexItem[] = entries
      .filter(({ module }) => {
        if (!validLocale) return true;
        return validLocale.get(module)?.has(locale) === true;
      })
      .map(({ module, source }) => ({
        module,
        title: resolveLocalizedValue(source.title, locale, module),
        description: resolveLocalizedValue(source.description, locale, ''),
      }));

    const indexPath = path.join(contentRoot, `index.${locale}.json`);

    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2), 'utf-8');
    console.log(`    ✅  Generated module index: ${path.basename(indexPath)}`);
  }
}

/** Generates localized structures and page metadata for selected modules. */
export function buildContent(
  moduleName?: string,
  contentRoot: string = root.content,
): void {
  const locales = ['en', 'zh-hans'];
  const modules = resolveModules(contentRoot, moduleName);
  const validLocale = new Map<string, Set<string>>(); // 收集每个模块的有效 locale

  console.log(`\n🚀 Scanning document source directory: ${contentRoot}`);

  let compiledCount = 0;

  for (const book of modules) {
    const bookDir = path.join(contentRoot, book);
    const structureSourcePath = path.join(bookDir, 'structure.json');

    if (!fs.existsSync(structureSourcePath)) {
      console.warn(
        `    ⚠️  Module [${book}] is missing the source "structure.json", skipped.`,
      );
      scanAndBuildDocMeta(bookDir, contentRoot);
      continue;
    }

    console.log(`\n  📖 Building module [${book}] ...`);
    compiledCount++;

    const rawStructure = JSON.parse(
      fs.readFileSync(structureSourcePath, 'utf-8'),
    ) as RawModuleStructure;
    const localeSet = new Set<string>(); // 该模块的有效 locale 集合

    for (const locale of locales) {
      const navigation = compileNavigation(
        rawStructure.navigation || [],
        bookDir,
        '',
        locale,
      ); // 先编译，再判空

      if (navigation.length === 0) {
        // 该语言下无任何有效导航 → 跳过整个 structure.${locale}.json
        console.log(
          `    ⏭️  Skipped (no localized navigation): structure.${locale}.json`,
        );
        continue;
      }

      const localizedStructure = {
        title: resolveLocalizedValue(rawStructure.title, locale, book),
        description: resolveLocalizedValue(
          rawStructure.description,
          locale,
          '',
        ),
        navigation, // 使用编译后的有效导航
      };

      const outPath = path.join(bookDir, `structure.${locale}.json`);
      fs.writeFileSync(
        outPath,
        JSON.stringify(localizedStructure, null, 2),
        'utf-8',
      );
      console.log(
        `    ✅  Generated localized structure: structure.${locale}.json`,
      );
      localeSet.add(locale);
    }

    if (localeSet.size > 0) validLocale.set(book, localeSet); // 记录有效 locale

    scanAndBuildDocMeta(bookDir, contentRoot);
  }

  // buildModuleIndex 挪到最后，传入 validLocale 以过滤无效模块
  if (moduleName === undefined)
    buildModuleIndex(contentRoot, locales, validLocale);

  console.log(
    `\n✨ Successfully processed ${compiledCount} documentation structures.\n`,
  );
}
