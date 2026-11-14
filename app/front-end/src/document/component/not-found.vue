<!-- @/document/component/not-found.vue -->
<template>
  <HeaderBar />

  <StateDisplay
    v-if="!available.length"
    type="not-found"
    :not-found-title="t('notFound.title')"
    :not-found-message="t('notFound.desc')"
    @action="router.push({ name: 'Home' })"
  />

  <div v-else class="locale-missing">
    <h2>{{ t('doc.locale.unavailable') }}</h2>
    <p>{{ t('doc.locale.unavailable.desc') }}</p>
    <nav :aria-label="t('doc.locale.available')">
      <template v-for="(locale, index) in available" :key="locale.code">
        <router-link class="link" :to="locale.path">{{
          locale.name
        }}</router-link>
        <span v-if="index < available.length - 1" aria-hidden="true"> — </span>
      </template>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { t } from '@fuyeor/vue-locale';
import { useRouter } from '@fuyeor/vue-router';
import { HeaderBar, StateDisplay } from '@fuyeor/interactify';
import { getAvailableLocale, getLocaleName } from '@app/config/locales';

const props = defineProps<{
  module: string;
  navigation: string;
  availableLocales: string[];
}>();

const router = useRouter();

const available = computed(() =>
  getAvailableLocale(props.availableLocales).map((locale) => ({
    code: locale,
    name: getLocaleName(locale),
    path: `/${locale}/${props.module}/${props.navigation}`,
  })),
);
</script>

<style scoped>
.locale-missing {
  max-width: 500px;
  margin: 100px auto 0;

  h2 {
    border: none;
    padding: 0;
  }
  p {
    margin-bottom: 30px;
  }
}
</style>
