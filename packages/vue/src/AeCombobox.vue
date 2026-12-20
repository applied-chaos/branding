<script setup lang="ts" generic="T extends string | number = string">
import {
  attachAnchorPositioning,
  filterSelectableOptions,
  getDefaultLocale,
  getHighlightSegments,
  groupSelectableOptions,
  type AeAnchorHandle,
  type AePlacement,
  type AeSelectableOption,
  type AeSize,
} from "@applied-entropy/core";
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useId,
  useTemplateRef,
  watch,
} from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export type AeComboboxOption<T extends string | number = string> = AeSelectableOption<T>;

export interface AeComboboxProps<T extends string | number = string> {
  id?: string;
  name?: string;
  options: readonly AeComboboxOption<T>[];
  multiple?: boolean;
  size?: AeSize;
  placeholder?: string;
  emptyText?: string;
  listboxLabel?: string;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeComboboxProps<T>>(), {
  id: undefined,
  name: undefined,
  multiple: false,
  size: "md",
  placeholder: undefined,
  emptyText: "No matches.",
  listboxLabel: "Options",
  placement: "bottom-start",
  offset: 4,
  forceFallback: false,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  select: [option: AeComboboxOption<T>];
}>();

const model = defineModel<T | T[] | null>({ default: null });
const attrs = useAttrs();
const uid = useId();
const rootRef = useTemplateRef<HTMLElement>("rootEl");
const anchorRef = useTemplateRef<HTMLElement>("anchorEl");
const inputRef = useTemplateRef<HTMLInputElement>("inputEl");
const listRef = useTemplateRef<HTMLElement>("listEl");

const query = ref("");
const edited = ref(false);
const searchText = computed(() => (edited.value ? query.value : ""));
const open = ref(false);
const activeIndex = ref(-1);
let anchorHandle: AeAnchorHandle | null = null;

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const listId = computed(() => `${control.id.value ?? uid}-list`);

const selectedList = computed<T[]>(() => {
  if (props.multiple) {
    return Array.isArray(model.value) ? (model.value as T[]) : [];
  }
  return model.value !== null && model.value !== undefined && !Array.isArray(model.value)
    ? [model.value as T]
    : [];
});

const selectedSet = computed(() => new Set<T>(selectedList.value));

const selectedOptions = computed(() =>
  selectedList.value.map((val) => {
    const found = props.options.find((o) => o.value === val);
    return found ?? ({ value: val, label: String(val) } as AeComboboxOption<T>);
  }),
);

watch(
  () => [model.value, props.multiple, props.options] as const,
  () => {
    edited.value = false;
    if (!props.multiple) {
      const val = !Array.isArray(model.value) ? (model.value as T | null) : null;
      if (val === null || val === undefined) {
        if (!open.value) {
          query.value = "";
        }
      } else {
        const match = props.options.find((o) => o.value === val);
        query.value = match ? match.label : String(val);
      }
    }
  },
  { immediate: true },
);

const optionGroups = computed(() =>
  groupSelectableOptions(filterSelectableOptions(props.options, searchText.value)),
);

const filteredOptions = computed(() => optionGroups.value.flatMap((group) => group.options));

const indexedGroups = computed(() => {
  let index = 0;
  return optionGroups.value.map((group) => ({
    name: group.name,
    items: group.options.map((option) => ({ option, index: index++ })),
  }));
});

const enabledFilteredIndices = computed(() =>
  filteredOptions.value
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0),
);

const optionId = (index: number) => `${listId.value}-opt-${index}`;

const activeDescendant = computed(() =>
  open.value && activeIndex.value >= 0 && activeIndex.value < filteredOptions.value.length
    ? optionId(activeIndex.value)
    : undefined,
);

const statusText = computed(() => {
  if (!open.value) {
    return "";
  }
  const n = filteredOptions.value.length;
  const locale = getDefaultLocale();
  return n ? `${n.toLocaleString(locale)} ${n === 1 ? "result" : "results"}` : "No results";
});

const inputClasses = computed(() => [
  "ae-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
]);

function syncAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  const anchor = anchorRef.value;
  const list = listRef.value;
  if (!anchor || !list) {
    return;
  }
  anchorHandle = attachAnchorPositioning(anchor, list, {
    placement: props.placement,
    offset: props.offset,
    forceFallback: props.forceFallback,
  });
}

function openList(): void {
  if (control.disabled.value) {
    return;
  }
  open.value = true;
  nextTick(() => {
    const list = listRef.value;
    const anchor = anchorRef.value;
    if (!list) {
      return;
    }
    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      if (rect.width > 0) {
        list.style.width = `${rect.width}px`;
      }
    }
    if (typeof list.showPopover === "function" && !list.matches(":popover-open")) {
      list.showPopover();
    }
    anchorHandle?.update({ placement: props.placement, offset: props.offset });
  });
}

function closeList(): void {
  open.value = false;
  edited.value = false;
  activeIndex.value = -1;
  const list = listRef.value;
  if (list && typeof list.hidePopover === "function" && list.matches(":popover-open")) {
    list.hidePopover();
  }
}

function selectOption(option: AeComboboxOption<T>): void {
  if (option.disabled) {
    return;
  }
  if (props.multiple) {
    const next = new Set<T>(selectedList.value);
    if (next.has(option.value)) {
      next.delete(option.value);
    } else {
      next.add(option.value);
    }
    model.value = [...next];
    query.value = "";
    emit("select", option);
    inputRef.value?.focus();
  } else {
    model.value = option.value;
    query.value = option.label;
    emit("select", option);
    closeList();
    inputRef.value?.focus();
  }
}

function removeSelected(value: T): void {
  if (!props.multiple || control.disabled.value) {
    return;
  }
  model.value = selectedList.value.filter((item) => item !== value);
  inputRef.value?.focus();
}

function onInput(event: Event): void {
  query.value = (event.target as HTMLInputElement).value;
  edited.value = true;
  if (!props.multiple && query.value === "" && model.value !== null) {
    model.value = null;
  }
  activeIndex.value = -1;
  openList();
}

function onPointerdown(): void {
  if (control.disabled.value) {
    return;
  }
  if (open.value) {
    closeList();
    return;
  }
  openList();
  const selectedIdx = props.multiple
    ? -1
    : filteredOptions.value.findIndex((o) => !o.disabled && selectedSet.value.has(o.value));
  if (selectedIdx >= 0) {
    activeIndex.value = selectedIdx;
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  const indices = enabledFilteredIndices.value;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    if (!open.value) {
      openList();
      const selectedIdx = filteredOptions.value.findIndex(
        (o) => !o.disabled && selectedSet.value.has(o.value),
      );
      if (!props.multiple && selectedIdx >= 0) {
        activeIndex.value = selectedIdx;
      } else if (indices.length > 0) {
        activeIndex.value = event.key === "ArrowDown" ? indices[0]! : indices[indices.length - 1]!;
      }
      return;
    }
    if (indices.length === 0) {
      return;
    }
    const pos = indices.indexOf(activeIndex.value);
    const nextPos =
      event.key === "ArrowDown"
        ? (pos + 1) % indices.length
        : pos <= 0
          ? indices.length - 1
          : pos - 1;
    activeIndex.value = indices[nextPos]!;
  } else if ((event.key === "Home" || event.key === "End") && open.value && indices.length > 0) {
    event.preventDefault();
    activeIndex.value = event.key === "Home" ? indices[0]! : indices[indices.length - 1]!;
  } else if (event.key === "Enter" && open.value && activeIndex.value >= 0) {
    const option = filteredOptions.value[activeIndex.value];
    if (option && !option.disabled) {
      event.preventDefault();
      selectOption(option);
    }
  } else if (event.key === "Escape" && open.value) {
    event.preventDefault();
    event.stopPropagation();
    closeList();
  } else if (event.key === "Tab" && open.value) {
    closeList();
  } else if (
    event.key === "Backspace" &&
    props.multiple &&
    !query.value &&
    selectedList.value.length > 0
  ) {
    model.value = selectedList.value.slice(0, -1);
  }
}

function onDocumentPointerDown(event: PointerEvent): void {
  if (!open.value) {
    return;
  }
  const target = event.target as Node | null;
  if (target && !rootRef.value?.contains(target) && !listRef.value?.contains(target)) {
    closeList();
  }
}

function focusInput(event: MouseEvent): void {
  if (event.target === event.currentTarget && !control.disabled.value) {
    inputRef.value?.focus();
  }
}

watch(activeDescendant, (id) => {
  if (id) {
    nextTick(() => document.getElementById(id)?.scrollIntoView({ block: "nearest" }));
  }
});

watch(
  () => [props.placement, props.offset, props.forceFallback] as const,
  () => {
    syncAnchor();
  },
);

onMounted(() => {
  syncAnchor();
  document.addEventListener("pointerdown", onDocumentPointerDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  if (open.value) {
    closeList();
  }
  anchorHandle?.destroy();
  anchorHandle = null;
});
</script>

<template>
  <div ref="rootEl" class="ae-combobox">
    <div
      v-if="multiple"
      ref="anchorEl"
      class="ae-combobox__tags"
      :data-invalid="control.invalid.value ? '' : undefined"
      @click="focusInput"
    >
      <span
        v-for="item in selectedOptions"
        :key="String(item.value)"
        class="ae-tag"
        :data-value="String(item.value)"
      >
        <span class="ae-tag__text">{{ item.label }}</span>
        <button
          class="ae-tag__remove"
          type="button"
          :disabled="control.disabled.value || undefined"
          :aria-label="`Remove ${item.label}`"
          @click="removeSelected(item.value)"
        >
          <AeIcon name="x" />
        </button>
      </span>
      <input
        :id="control.id.value"
        ref="inputEl"
        class="ae-combobox__input"
        type="text"
        role="combobox"
        :value="query"
        :placeholder="placeholder"
        :disabled="control.disabled.value || undefined"
        :required="(control.required.value && selectedList.length === 0) || undefined"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="listId"
        aria-autocomplete="list"
        :aria-activedescendant="activeDescendant"
        :aria-invalid="control.ariaInvalid.value"
        :aria-describedby="control.describedBy.value"
        autocomplete="off"
        @pointerdown="onPointerdown"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>
    <div v-else ref="anchorEl" class="ae-input-group ae-search">
      <AeIcon name="search" class="ae-input-group__icon" />
      <input
        :id="control.id.value"
        ref="inputEl"
        :class="inputClasses"
        type="text"
        role="combobox"
        :value="query"
        :placeholder="placeholder"
        :disabled="control.disabled.value || undefined"
        :required="control.required.value || undefined"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="listId"
        aria-autocomplete="list"
        :aria-activedescendant="activeDescendant"
        :aria-invalid="control.ariaInvalid.value"
        :aria-describedby="control.describedBy.value"
        autocomplete="off"
        @pointerdown="onPointerdown"
        @input="onInput"
        @keydown="onKeydown"
      />
    </div>

    <ul
      :id="listId"
      ref="listEl"
      class="ae-combobox__list"
      role="listbox"
      :aria-label="listboxLabel"
      :aria-multiselectable="multiple ? 'true' : undefined"
      popover="manual"
      :hidden="!open || undefined"
      @mousedown.prevent
    >
      <li
        v-for="(group, groupIndex) in indexedGroups"
        :key="group.name"
        class="ae-combobox__group"
        role="presentation"
      >
        <div
          :role="group.name ? 'group' : undefined"
          :aria-labelledby="group.name ? `${listId}-grp-${groupIndex}` : undefined"
        >
          <span
            v-if="group.name"
            :id="`${listId}-grp-${groupIndex}`"
            class="ae-combobox__heading"
            role="presentation"
          >
            {{ group.name }}
          </span>
          <ul class="ae-combobox__group-list" role="presentation">
            <li
              v-for="{ option, index } in group.items"
              :id="optionId(index)"
              :key="String(option.value)"
              class="ae-combobox__option"
              role="option"
              :data-active="activeIndex === index ? '' : undefined"
              :aria-selected="
                (
                  multiple
                    ? selectedSet.has(option.value)
                    : activeIndex === index || selectedSet.has(option.value)
                )
                  ? 'true'
                  : 'false'
              "
              :aria-disabled="option.disabled ? 'true' : undefined"
              @click="selectOption(option)"
            >
              <AeIcon v-if="option.icon" :name="option.icon" />
              <span class="ae-combobox__label">
                <template
                  v-for="(seg, sIdx) in getHighlightSegments(option.label, searchText)"
                  :key="sIdx"
                >
                  <mark v-if="seg.match">{{ seg.text }}</mark>
                  <template v-else>{{ seg.text }}</template>
                </template>
              </span>
              <span v-if="option.meta" class="ae-combobox__meta">{{ option.meta }}</span>
              <AeIcon
                v-if="multiple && selectedSet.has(option.value)"
                name="check"
                class="ae-combobox__check"
              />
            </li>
          </ul>
        </div>
      </li>
      <li v-if="filteredOptions.length === 0" class="ae-combobox__empty" role="presentation">
        {{ emptyText }}
      </li>
    </ul>

    <template v-if="name">
      <input
        v-for="val in selectedList"
        :key="String(val)"
        type="hidden"
        :name="name"
        :value="val"
      />
      <input v-if="selectedList.length === 0 && !multiple" type="hidden" :name="name" value="" />
    </template>

    <span class="ae-visually-hidden ae-combobox__status" aria-live="polite">{{ statusText }}</span>
  </div>
</template>
