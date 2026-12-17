<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeNavItem {
  id?: string;
  label: string;
  icon?: AeIconName;
  href?: string;
  to?: AeLinkLocation;
  current?: boolean;
  disabled?: boolean;
}

export interface AeNavbarProps {
  items?: AeNavItem[];
  ink?: boolean;
  sticky?: boolean;
  label?: string;
  menuLabel?: string;
  brandHref?: string;
  brandTo?: AeLinkLocation;
  brandLabel?: string;
  brandMark?: boolean;
  product?: string;
  spectrum?: boolean;
}

const props = withDefaults(defineProps<AeNavbarProps>(), {
  items: () => [],
  ink: false,
  sticky: false,
  label: "Primary",
  menuLabel: "Menu",
  brandHref: undefined,
  brandTo: undefined,
  brandLabel: undefined,
  brandMark: false,
  product: undefined,
  spectrum: false,
});

const open = defineModel<boolean>("open", { default: false });

const slots = useSlots();
const uid = useId();
const collapseId = `${uid}-collapse`;
const toggleRef = ref<HTMLButtonElement | null>(null);
const linkComponent = useLinkComponent();

const hasCollapseContent = computed(
  () =>
    props.items.length > 0 || Boolean(slots.links || slots.crumbs || slots.search || slots.default),
);

const hasBrand = computed(() => Boolean(slots.brand || props.brandLabel || props.product));

const brandResolved = computed(() =>
  resolveLinkTarget(linkComponent.value, { to: props.brandTo, href: props.brandHref }, "span"),
);

function resolveItem(item: AeNavItem) {
  return resolveLinkTarget(
    linkComponent.value,
    { to: item.to, href: item.href, disabled: item.disabled },
    "a",
  );
}

function handleDocumentKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape" && open.value) {
    open.value = false;
    toggleRef.value?.focus();
  }
}

onMounted(() => {
  document.addEventListener("keydown", handleDocumentKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleDocumentKeydown);
});
</script>

<template>
  <header :class="['ae-navbar', { 'ae-navbar--ink': ink, 'ae-navbar--sticky': sticky }]">
    <hr v-if="spectrum" class="ae-spectrum-rule" />
    <div class="ae-navbar__inner">
      <component
        :is="brandResolved.component"
        v-if="hasBrand"
        :class="['ae-navbar__brand', { 'ae-navbar__brand--mark': brandMark }]"
        v-bind="brandResolved.attrs"
      >
        <slot name="brand">
          <span v-if="brandLabel">{{ brandLabel }}</span>
          <span v-if="product" class="ae-navbar__product">{{ product }}</span>
        </slot>
      </component>

      <nav
        v-if="hasCollapseContent"
        :id="collapseId"
        class="ae-navbar__collapse"
        :data-open="open ? '' : undefined"
        :aria-label="label"
      >
        <div v-if="$slots.crumbs" class="ae-navbar__crumbs">
          <slot name="crumbs" />
        </div>
        <slot name="links">
          <ul v-if="items.length > 0" class="ae-navbar__links">
            <li v-for="(item, index) in items" :key="item.id ?? item.label ?? index">
              <component
                :is="resolveItem(item).component"
                v-bind="resolveItem(item).attrs"
                :aria-current="item.current ? 'page' : undefined"
              >
                <AeIcon v-if="item.icon" :name="item.icon" />
                {{ item.label }}
              </component>
            </li>
          </ul>
        </slot>
        <slot />
        <div v-if="$slots.search" class="ae-navbar__search" role="search">
          <slot name="search" />
        </div>
      </nav>

      <div v-if="$slots.actions" class="ae-navbar__actions">
        <slot name="actions" />
      </div>

      <button
        v-if="hasCollapseContent"
        ref="toggleRef"
        class="ae-btn ae-btn--icon ae-btn--quiet ae-navbar__toggle"
        type="button"
        :aria-controls="collapseId"
        :aria-expanded="open"
        :aria-label="menuLabel"
        @click="open = !open"
      >
        <AeIcon name="menu-2" />
      </button>
    </div>
  </header>
</template>
