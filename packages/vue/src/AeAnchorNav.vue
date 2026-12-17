<script setup lang="ts">
import { computeActiveSectionId } from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, watch } from "vue";

export interface AeAnchorNavItem {
  id: string;
  label: string;
  children?: AeAnchorNavItem[];
}

export interface AeAnchorNavProps {
  items: AeAnchorNavItem[];
  title?: string;
  label?: string;
  sticky?: boolean;
  container?: HTMLElement | string | null;
  offset?: number;
}

const props = withDefaults(defineProps<AeAnchorNavProps>(), {
  title: "On this page",
  label: "On this page",
  sticky: false,
  container: null,
  offset: 100,
});

const activeId = defineModel<string>("activeId", { default: "" });

const flatIds = computed<string[]>(() => {
  const ids: string[] = [];
  for (const item of props.items) {
    ids.push(item.id);
    if (item.children) {
      for (const child of item.children) {
        ids.push(child.id);
      }
    }
  }
  return ids;
});

let observer: IntersectionObserver | undefined;
let controller: AbortController | undefined;

function resolveContainer(): HTMLElement | null {
  if (typeof props.container === "string") {
    return document.getElementById(props.container);
  }
  return props.container ?? null;
}

function evaluate(): void {
  const pane = resolveContainer();
  const paneTop = pane ? pane.getBoundingClientRect().top : 0;
  const sections: Array<{ id: string; top: number }> = [];

  for (const id of flatIds.value) {
    const el = document.getElementById(id);
    if (!el) {
      continue;
    }
    sections.push({
      id,
      top: el.getBoundingClientRect().top - paneTop,
    });
  }

  if (sections.length === 0) {
    return;
  }

  const nextId = computeActiveSectionId(sections, {
    offset: props.offset,
    scrollTop: pane ? pane.scrollTop : window.scrollY,
    clientHeight: pane ? pane.clientHeight : window.innerHeight,
    scrollHeight: pane ? pane.scrollHeight : document.documentElement.scrollHeight,
  });

  if (nextId) {
    activeId.value = nextId;
  }
}

function bind(): void {
  controller?.abort();
  observer?.disconnect();
  controller = new AbortController();

  const pane = resolveContainer();
  const scrollTarget: EventTarget = pane ?? window;
  scrollTarget.addEventListener("scroll", evaluate, { passive: true, signal: controller.signal });
  window.addEventListener("resize", evaluate, { passive: true, signal: controller.signal });

  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      () => {
        evaluate();
      },
      { root: pane, rootMargin: "0px 0px -70% 0px" },
    );
    for (const id of flatIds.value) {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    }
  }

  evaluate();
}

onMounted(() => {
  bind();
});

watch(
  () => [props.container, flatIds.value.join(",")],
  () => {
    bind();
  },
);

onBeforeUnmount(() => {
  controller?.abort();
  observer?.disconnect();
});
</script>

<template>
  <nav :class="['ae-anchor-nav', { 'ae-anchor-nav--sticky': sticky }]" :aria-label="label">
    <p v-if="title" class="ae-anchor-nav__title">{{ title }}</p>
    <ul>
      <li v-for="item in items" :key="item.id">
        <a
          :href="`#${item.id}`"
          :aria-current="activeId === item.id ? 'location' : undefined"
          @click="activeId = item.id"
        >
          {{ item.label }}
        </a>
        <ul v-if="item.children && item.children.length > 0">
          <li v-for="child in item.children" :key="child.id">
            <a
              :href="`#${child.id}`"
              :aria-current="activeId === child.id ? 'location' : undefined"
              @click="activeId = child.id"
            >
              {{ child.label }}
            </a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>
