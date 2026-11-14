<!-- @/document/component/nav.vue -->
<template>
  <div class="sidebar-tree">
    <NavItem
      v-for="node in props.navigation"
      :key="node.slug"
      :node="node"
      :locale="props.locale"
      :module="props.module"
      :active-path="props.activePath"
      :base-path="`/${props.locale}/${props.module}`"
    />
  </div>
</template>

<script setup lang="ts">
import NavItem from './nav-item.vue';
import type { NavNode } from '@/document/type';

const props = defineProps<{
  // Localized array
  navigation: NavNode[];
  locale: string;
  module: string;
  // currently selected physical path (e.g., 'formatter/using')
  activePath: string | null | undefined;
}>();
</script>

<style>
.sidebar-tree,
.foldable,
.foldable-content {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sidebar-tree {
  margin: 6px 14px;

  .foldable-toggle:not(:checked) ~ .foldable-content {
    display: none;
  }

  .nav-item,
  .foldable-header {
    margin: 0;
    padding: 8px 10px;
  }

  .foldable-header > p,
  .nav-item {
    font-size: 1.05rem;
  }

  .foldable-header {
    img {
      width: 1.5rem;
    }
  }

  .foldable-content {
    margin-left: 16px;
    padding-left: 12px;
    border-left: var(--border-default);
  }
}
</style>
