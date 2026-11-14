<!-- @/document/index.vue -->
<template>
  <HeaderBar v-if="module" :title="module.title" />

  <StateDisplay
    v-if="!isRetrieved"
    :type="status"
    :not-found-title="t('content.notFound')"
    :not-found-message="t('content.notFound.desc')"
    @action="router.push({ name: 'Home' })"
  />

  <div v-else-if="module" class="content-layout">
    <header class="module-header">
      <p class="module-eyebrow">{{ t('module.directory') }}</p>
      <h1>{{ module.title }}</h1>
      <p class="module-description">{{ module.description }}</p>
    </header>

    <MasonryGrid :items="directorySections" :mobile-columns="1">
      <template #default="{ item }">
        <section class="directory-section">
          <h2>{{ item.title }}</h2>
          <ul class="directory-list">
            <ModuleDirectoryItem
              v-for="node in item.nodes"
              :key="node.slug"
              :node="node"
              :base-path="
                item.id === 'overview' ? basePath : `${basePath}/${item.id}`
              "
            />
          </ul>
        </section>
      </template>
    </MasonryGrid>
  </div>

  <LeftAnchor>
    <DocNav
      v-if="isRetrieved"
      :navigation="module!.navigation"
      :locale="contentLocale"
      :module="currentModule"
      :active-path="null"
    />
  </LeftAnchor>
</template>

<script setup lang="ts">
import LeftAnchor from '@app/component/left-anchor.vue';
import DocNav from '@/document/component/nav.vue';
import ModuleDirectoryItem from '@/document/component/module-directory.vue';

import { computed, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from '@fuyeor/vue-router';
import { t } from '@fuyeor/vue-locale';
import { useTitleStore } from '@fuyeor/commons';
import { HeaderBar, MasonryGrid, StateDisplay } from '@fuyeor/interactify';
import { useModuleStructure } from '@/document/composable/useDoc';
import { getContentLocale } from '@app/config/locales';
import { buildModuleDirectorySections } from '@/document/util/module-directory';

const route = useRoute();
const router = useRouter();

const titleStore = useTitleStore();

const currentLocale = computed(() => String(route.params.locale));
const contentLocale = computed(() => getContentLocale(currentLocale.value));
const currentModule = computed(() => String(route.params.module));
const basePath = computed(
  () => `/${currentLocale.value}/${currentModule.value}`,
);

const {
  data: module,
  status,
  isRetrieved,
} = useModuleStructure(
  () => currentModule.value,
  () => contentLocale.value,
);

const directorySections = computed(() =>
  module.value
    ? buildModuleDirectorySections(
        module.value.navigation,
        t('module.overview'),
      )
    : [],
);

watch(
  [module, isRetrieved],
  ([structure, retrieved]) => {
    if (retrieved && structure) titleStore.setDynamicSegment(structure.title);
  },
  { immediate: true },
);

onUnmounted(() => titleStore.clearDynamicSegment());
</script>

<style>
.module-header {
  margin-bottom: 2.5rem;

  h1 {
    margin: 1.6rem 0;
    color: var(--text-primary);
    font-size: 2.4rem;
  }
}

.module-eyebrow {
  margin: 0;
  color: var(--text-accent);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.module-description {
  margin: 0;
  color: var(--text-secondary);
  font-size: 1.12rem;
  line-height: 1.65;
}

.directory-section {
  box-sizing: border-box;
  padding: 1.35rem 1.5rem 1.5rem;
  border: var(--border-default);
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  box-shadow: var(--shadow-sm, 0 8px 24px rgb(0 0 0 / 4%));

  h2 {
    margin: 0 0 1rem;
    color: var(--text-primary);
    font-size: 1.18rem;
    line-height: 1.35;
  }
}

.directory-list {
  margin: 0;
  padding: 0;
}

@media (width <= 768px) {
  .module-directory {
    padding: 2rem 1rem 4rem;
  }
}
</style>
