// @fuyeor/reference-generator/src/start.ts
import process from 'node:process';
import { buildContent } from './index.ts';
import { parseModuleName } from './start-options.ts';

try {
  buildContent(parseModuleName());
} catch (error) {
  console.error('\n❌ Content generation failed:', (error as Error).message);
  process.exit(1);
}
