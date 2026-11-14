// @fuyeor/reference-generator/src/constant.ts
import { resolve } from 'node:path';

export const root = {
  content: resolve(import.meta.dirname, '../../../content'),
  frontend: resolve(import.meta.dirname, '../../../app/front-end/dist'),
};

export type {
  ModuleIndexItem,
  NavNode,
} from '../../../app/front-end/src/document/type';
