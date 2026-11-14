<!-- @/document/component/module-directory.vue -->
<template>
  <li v-if="node.navigation.length > 0" class="directory-item directory-group">
    <h4>{{ node.title }}</h4>
    <ul>
      <module-directory
        v-for="child in node.navigation"
        :key="child.slug"
        :node="child"
        :base-path="fullPath"
      />
    </ul>
  </li>

  <li v-else class="directory-item">
    <router-link :to="fullPath">{{ node.title }}</router-link>
  </li>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { NavNode } from '@/document/type';

const { node, basePath } = defineProps<{
  node: NavNode;
  basePath: string;
}>();

const fullPath = computed(() => `${basePath}/${node.slug}`);
</script>

<style scoped>
.directory-item {
  list-style: none;

  a {
    display: block;
    padding: 0.38rem 0;
    color: var(--text-secondary);
    text-decoration: none;
    line-height: 1.45;

    &:hover {
      color: var(--text-accent);
    }
  }
}

.directory-group {
  margin: 12px 0;

  h4 {
    margin: 1rem -0.1rem;
    color: var(--text-primary);
    font-size: 0.95rem;
    font-weight: 600;
  }

  .directory-item {
    position: relative;
    padding-left: 14px;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 50%;
      width: 6px;
      height: 1px;
      background: var(--text-secondary);
      transform: translateY(-50%);
    }
  }
}
</style>
