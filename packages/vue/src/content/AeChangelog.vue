<script setup lang="ts">
export interface AeChangelogSection {
  title: string;
  items: readonly string[];
}

export interface AeChangelogEntry {
  version: string;
  date?: string;
  datetime?: string;
  href?: string;
  summary?: string;
  sections?: readonly AeChangelogSection[];
}

export interface AeChangelogProps {
  entries?: readonly AeChangelogEntry[];
}

withDefaults(defineProps<AeChangelogProps>(), {
  entries: () => [],
});
</script>

<template>
  <ol class="ae-changelog">
    <slot>
      <li v-for="entry in entries" :key="entry.version">
        <article class="ae-changelog__entry">
          <div class="ae-changelog__meta">
            <h3 class="ae-changelog__version">
              <a v-if="entry.href" :href="entry.href">{{ entry.version }}</a>
              <template v-else>{{ entry.version }}</template>
            </h3>
            <time v-if="entry.date" class="ae-changelog__date" :datetime="entry.datetime">
              {{ entry.date }}
            </time>
          </div>
          <div class="ae-changelog__body">
            <p v-if="entry.summary">{{ entry.summary }}</p>
            <template v-for="section in entry.sections ?? []" :key="section.title">
              <h4>{{ section.title }}</h4>
              <ul>
                <li v-for="(item, idx) in section.items" :key="idx">{{ item }}</li>
              </ul>
            </template>
          </div>
        </article>
      </li>
    </slot>
  </ol>
</template>
