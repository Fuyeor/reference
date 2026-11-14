// @fuyeor/reference-generator/src/sitemap/cli.ts
import process from 'node:process';
import { buildSitemap } from './index.ts';
import { root } from '#/constant.ts';

try {
  buildSitemap(root.content, root.frontend);
  console.log(`✨ Generated multilingual sitemaps in ${root.frontend}.\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error('\n❌ Sitemap generation failed:', message);
  process.exit(1);
}
