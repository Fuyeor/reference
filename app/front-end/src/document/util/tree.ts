// @/document/util/tree.ts
import type { NavNode } from '@/document/type';

export interface FlatPageNode {
  slugPath: string;
  title: string;
}

/**
 * Recursively flattens the navigation tree to collect all leaf pages
 */
export function flattenNavNodes(
  node: NavNode[],
  parentPath = '',
  locale: string,
): FlatPageNode[] {
  let list: FlatPageNode[] = [];

  for (const item of node) {
    const currentPath = parentPath ? `${parentPath}/${item.slug}` : item.slug;

    if (item.navigation.length > 0) {
      list = list.concat(flattenNavNodes(item.navigation, currentPath, locale));
    } else {
      list.push({ slugPath: currentPath, title: item.title });
    }
  }

  return list;
}
