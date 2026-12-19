<script setup lang="ts">
import {
  AeCombobox,
  AeField,
  AeFilterSelect,
  AeFormGrid,
  AeTagsInput,
  type AeComboboxOption,
  type AeFilterOption,
} from "@applied-entropy/vue";
import { mountFilterSelect, type AeFilterSelectHandle } from "@applied-entropy/web";
import { onBeforeUnmount, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const nodeOptions: AeComboboxOption<string>[] = [
  {
    value: "lancache-01",
    label: "lancache-01",
    meta: "10.20.0.14",
    icon: "server",
    keywords: "cache dns",
  },
  {
    value: "lancache-02",
    label: "lancache-02",
    meta: "10.20.0.15",
    icon: "server",
    keywords: "cache",
  },
  {
    value: "aperture-gw-01",
    label: "aperture-gw-01",
    meta: "10.20.1.1",
    icon: "router",
    keywords: "gateway wifi",
  },
  {
    value: "trainboard-pi",
    label: "trainboard-pi",
    meta: "10.20.2.20",
    icon: "device-desktop",
    keywords: "display pi",
  },
];

const networkOptions: AeComboboxOption<string>[] = [
  {
    value: "lanfest",
    label: "LANFest Main Hall",
    group: "LANFest Events",
    meta: "172.16.208.0/24",
  },
  { value: "lanfest-bar", label: "LANFest Bar", group: "LANFest Events", meta: "172.16.209.0/24" },
  {
    value: "midgar-a",
    label: "Midgar Party 2026",
    group: "Midgar LAN",
    meta: "Already joined",
    disabled: true,
  },
  { value: "midgar-b", label: "Midgar Spring", group: "Midgar LAN", meta: "172.16.210.0/24" },
  { value: "home", label: "Home network", group: "Personal", meta: "172.16.211.0/24" },
];
const groupedNetwork = ref<string | null>(null);

const actionOptions: AeFilterOption<string>[] = [
  { value: "cache.purge", label: "Purge cache", group: "Cache", meta: "14" },
  { value: "cache.prefill", label: "Prefill Steam", group: "Cache", meta: "32" },
  { value: "cache.sync", label: "Sync upstream", group: "Cache", meta: "8" },
  { value: "net.dhcp", label: "DHCP lease", group: "Network", meta: "120" },
  { value: "net.vlan", label: "Switch VLAN", group: "Network", meta: "6" },
  { value: "net.dns", label: "DNS override", group: "Network", meta: "19" },
  { value: "auth.login", label: "Admin sign in", group: "Audit", meta: "41" },
  { value: "auth.token", label: "Rotate API key", group: "Audit", meta: "3" },
  { value: "auth.revoke", label: "Revoke session", group: "Audit", meta: "9" },
];

const singleNode = ref<string | null>("lancache-01");
const multiNodes = ref<string[]>(["lancache-01", "aperture-gw-01"]);
const selectedActions = ref<string[]>(["cache.purge", "net.dhcp"]);
const topics = ref<string[]>(["lancache", "aperture", "musicparty"]);
const limitedTags = ref<string[]>(["https://trainboard.example"]);

let filterSelectHandle: AeFilterSelectHandle | null = null;

function onFilterSelectNativeReady(host: HTMLElement): void {
  filterSelectHandle?.destroy();
  filterSelectHandle = null;
  const target = host.querySelector<HTMLElement>("[data-sc-filter-mount]");
  if (!target) {
    return;
  }
  filterSelectHandle = mountFilterSelect(target, {
    label: "Action",
    options: actionOptions,
    value: ["cache.purge", "net.dhcp"],
  });
}

onBeforeUnmount(() => {
  filterSelectHandle?.destroy();
  filterSelectHandle = null;
});

const comboboxNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-cb-single">Find a node</label>
    <div class="ae-combobox" data-ae-combobox>
      <div class="ae-input-group ae-search">
        <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
        <input class="ae-input" id="sc-cb-single" role="combobox" aria-expanded="false" aria-controls="sc-cb-single-list" aria-autocomplete="list" autocomplete="off" value="lancache-01" placeholder="Name, IP or role">
      </div>
      <ul class="ae-combobox__list" id="sc-cb-single-list" role="listbox" aria-label="Nodes" popover="manual" hidden>
        <li class="ae-combobox__option" role="option" id="sc-cb-s1" data-value="lancache-01" data-keywords="cache dns"><i class="ae-i ae-i-server" aria-hidden="true"></i><span class="ae-combobox__label">lancache-01</span><span class="ae-combobox__meta">10.20.0.14</span></li>
        <li class="ae-combobox__option" role="option" id="sc-cb-s2" data-value="lancache-02" data-keywords="cache"><i class="ae-i ae-i-server" aria-hidden="true"></i><span class="ae-combobox__label">lancache-02</span><span class="ae-combobox__meta">10.20.0.15</span></li>
        <li class="ae-combobox__option" role="option" id="sc-cb-s3" data-value="aperture-gw-01" data-keywords="gateway wifi"><i class="ae-i ae-i-router" aria-hidden="true"></i><span class="ae-combobox__label">aperture-gw-01</span><span class="ae-combobox__meta">10.20.1.1</span></li>
        <li class="ae-combobox__option" role="option" id="sc-cb-s4" data-value="trainboard-pi" data-keywords="display pi"><i class="ae-i ae-i-device-desktop" aria-hidden="true"></i><span class="ae-combobox__label">trainboard-pi</span><span class="ae-combobox__meta">10.20.2.20</span></li>
        <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
      </ul>
    </div>
    <p class="ae-help">Try typing "gw", "cache" or "pi".</p>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-cb-multi">Target nodes (multi)</label>
    <div class="ae-combobox" data-ae-combobox data-multiple>
      <div class="ae-combobox__tags">
        <input class="ae-combobox__input" id="sc-cb-multi" role="combobox" aria-expanded="false" aria-controls="sc-cb-multi-list" aria-autocomplete="list" autocomplete="off" placeholder="Pick nodes">
      </div>
      <ul class="ae-combobox__list" id="sc-cb-multi-list" role="listbox" aria-label="Target nodes" aria-multiselectable="true" popover="manual" hidden>
        <li class="ae-combobox__option" role="option" id="sc-cb-m1" data-value="lancache-01"><span class="ae-combobox__label">lancache-01</span><span class="ae-combobox__meta">10.20.0.14</span></li>
        <li class="ae-combobox__option" role="option" id="sc-cb-m2" data-value="aperture-gw-01"><span class="ae-combobox__label">aperture-gw-01</span><span class="ae-combobox__meta">10.20.1.1</span></li>
        <li class="ae-combobox__option" role="option" id="sc-cb-m3" data-value="trainboard-pi"><span class="ae-combobox__label">trainboard-pi</span><span class="ae-combobox__meta">10.20.2.20</span></li>
        <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
      </ul>
    </div>
  </div>
</div>`;

const comboboxVueCode = `<AeFormGrid :columns="2">
  <AeField label="Find a node" hint="Try typing 'gw', 'cache' or 'pi'.">
    <AeCombobox v-model="singleNode" :options="nodeOptions" placeholder="Name, IP or role" />
  </AeField>
  <AeField label="Target nodes (multi)">
    <AeCombobox v-model="multiNodes" :options="nodeOptions" multiple placeholder="Pick nodes" />
  </AeField>
</AeFormGrid>`;

const comboboxGroupsNativeHtml = `<div class="ae-field">
  <label class="ae-label" for="sc-cb-groups">Network</label>
  <div class="ae-combobox" data-ae-combobox>
    <div class="ae-input-group ae-search">
      <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
      <input class="ae-input" id="sc-cb-groups" role="combobox" aria-expanded="false" aria-controls="sc-cb-groups-list" aria-autocomplete="list" autocomplete="off" placeholder="Find a network">
    </div>
    <ul class="ae-combobox__list" id="sc-cb-groups-list" role="listbox" aria-label="Networks" popover="manual" hidden>
      <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="sc-cb-g1">
        <span class="ae-combobox__heading" id="sc-cb-g1" role="presentation">LANFest Events</span>
        <ul class="ae-combobox__group-list" role="presentation">
          <li class="ae-combobox__option" role="option" id="sc-cb-g1-o1" data-value="lanfest"><span class="ae-combobox__label">LANFest Main Hall</span></li>
        </ul>
      </div></li>
      <li class="ae-combobox__group" role="presentation"><div role="group" aria-labelledby="sc-cb-g2">
        <span class="ae-combobox__heading" id="sc-cb-g2" role="presentation">Midgar LAN</span>
        <ul class="ae-combobox__group-list" role="presentation">
          <li class="ae-combobox__option" role="option" id="sc-cb-g2-o1" data-value="midgar-a" aria-disabled="true"><span class="ae-combobox__label">Midgar Party 2026</span><span class="ae-combobox__meta">Already joined</span></li>
          <li class="ae-combobox__option" role="option" id="sc-cb-g2-o2" data-value="midgar-b"><span class="ae-combobox__label">Midgar Spring</span></li>
        </ul>
      </div></li>
      <li class="ae-combobox__empty" role="presentation" hidden>No matches.</li>
    </ul>
  </div>
</div>`;

const comboboxGroupsVueCode = `<AeCombobox
  v-model="network"
  :options="[
    { value: 'lanfest', label: 'LANFest Main Hall', group: 'LANFest Events' },
    { value: 'midgar-a', label: 'Midgar Party 2026', group: 'Midgar LAN', disabled: true, meta: 'Already joined' },
    { value: 'midgar-b', label: 'Midgar Spring', group: 'Midgar LAN' },
  ]"
  placeholder="Find a network"
/>`;

const filterSelectNativeHtml = `<div class="ae-cluster">
  <div data-sc-filter-mount></div>
</div>`;

const filterSelectHtmlCode = `import { mountFilterSelect } from "@applied-entropy/web";

const handle = mountFilterSelect(container, {
  label: "Action",
  options: [
    { value: "cache.purge", label: "Purge cache", group: "Cache", meta: "14" },
    { value: "cache.prefill", label: "Prefill Steam", group: "Cache", meta: "32" },
    { value: "net.dhcp", label: "DHCP lease", group: "Network", meta: "120" },
  ],
  value: ["cache.purge", "net.dhcp"],
  onChange: (next) => console.log(next),
});`;

const filterSelectVueCode = `<AeFilterSelect
  v-model="selectedActions"
  label="Action"
  :options="actionOptions"
/>`;

const tagsNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-tags-1">Topics</label>
    <div class="ae-tags-input" data-ae-tags="topics">
      <span class="ae-tag" data-value="lancache"><span class="ae-tag__text">lancache</span><button class="ae-tag__remove" type="button" aria-label="Remove lancache"><i class="ae-i ae-i-x" aria-hidden="true"></i></button><input type="hidden" name="topics" value="lancache"></span>
      <span class="ae-tag" data-value="aperture"><span class="ae-tag__text">aperture</span><button class="ae-tag__remove" type="button" aria-label="Remove aperture"><i class="ae-i ae-i-x" aria-hidden="true"></i></button><input type="hidden" name="topics" value="aperture"></span>
      <input class="ae-tags-input__field" id="sc-tags-1" placeholder="Add a topic" autocomplete="off">
    </div>
    <p class="ae-help">Enter or comma adds. Backspace removes the last chip.</p>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-tags-2">Allowed origins (limits)</label>
    <div class="ae-tags-input" data-ae-tags="origins" data-max-tags="3" data-max-length="28">
      <span class="ae-tag" data-value="https://trainboard.example"><span class="ae-tag__text">https://trainboard.example</span><button class="ae-tag__remove" type="button" aria-label="Remove https://trainboard.example"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
      <input class="ae-tags-input__field" id="sc-tags-2" placeholder="https://service.example" autocomplete="off">
    </div>
    <p class="ae-help">Up to 3 origins, 28 characters each.</p>
  </div>
</div>`;

const tagsVueCode = `<AeFormGrid :columns="2">
  <AeField label="Topics" hint="Enter or comma adds. Backspace removes the last chip.">
    <AeTagsInput v-model="topics" name="topics" placeholder="Add a topic" />
  </AeField>
  <AeField label="Allowed origins (limits)" hint="Up to 3 origins, 28 characters each.">
    <AeTagsInput v-model="limitedTags" :max-tags="3" :max-length="28" placeholder="https://service.example" />
  </AeField>
</AeFormGrid>`;

const propsRows: ApiPropRow[] = [
  {
    name: "AeCombobox<T>.options",
    type: "readonly AeComboboxOption<T>[]",
    default: "required",
    description:
      "Typed options with value, label, optional meta, icon, keywords, group, and disabled. Options sharing a group render under a heading.",
  },
  {
    name: "AeCombobox<T>.multiple",
    type: "boolean",
    default: "false",
    description: "Switches to multi-select chip input with aria-multiselectable listbox.",
  },
  {
    name: "AeFilterSelect<T>.options",
    type: "readonly AeFilterOption<T>[]",
    default: "required",
    description:
      "Options with optional group and meta; groups render select-all checkboxes with indeterminate state.",
  },
  {
    name: "AeFilterSelect<T>.searchThreshold",
    type: "number",
    default: "8",
    description: "Shows the search input automatically when option count exceeds this threshold.",
  },
  {
    name: "AeTagsInput.maxTags / maxLength",
    type: "number",
    default: "undefined",
    description: "Enforces tag count and per-tag character limits with clear inline errors.",
  },
];

const eventsRows: ApiEventRow[] = [
  {
    name: "AeCombobox.select",
    payload: "AeComboboxOption<T>",
    description: "Emitted when an option is chosen.",
  },
  {
    name: "AeTagsInput.error",
    payload: "string",
    description: "Emitted when a tag violates maxTags or maxLength.",
  },
  {
    name: "ae:combobox-select / ae:filter-select-change",
    payload: "{ value }",
    description: "Native Helpers events dispatched on selection changes.",
  },
];

const attributesRows: ApiAttributeRow[] = [
  {
    attribute: "data-ae-combobox",
    values: "data-multiple",
    description: "Wires createCombobox() with ARIA keyboard nav and anchor positioning fallback.",
  },
  {
    attribute: "data-ae-filter-select",
    values: "data-label, data-search-threshold, data-any-label",
    description:
      "Declarative hook for createFilterSelect(), paired with programmatic mountFilterSelect().",
  },
  {
    attribute: "data-ae-tags",
    values: "field-name, data-max-tags, data-max-length",
    description: "Wires createTagsInput() with hidden input submission and limit validation.",
  },
];

const classesRows: ApiClassRow[] = [
  {
    className: ".ae-combobox",
    description:
      "Combobox wrapper with __tags, __list, __group, __heading, __group-list, __option, __label, __meta, and __empty.",
  },
  {
    className: ".ae-filter-select",
    description:
      "Grouped multi-select popover with __trigger, __popover, __search, __group, __heading, __all, and __footer.",
  },
  { className: ".ae-tags-input", description: "Chip container with __field and __error." },
];
</script>

<template>
  <ComponentDocFrame
    title="Combobox, filter select and tags"
    description="Searchable single and multi Combobox, grouped multi-select FilterSelect with full Native Helpers parity, and limit-validated TagsInput."
    :props-api="propsRows"
    :events-api="eventsRows"
    :attributes-api="attributesRows"
    :classes-api="classesRows"
  >
    <DemoStage
      title="Combobox (single and multi)"
      description="Keeps focus on the input while Arrow keys, Home, End, Enter, and Escape traverse the listbox via aria-activedescendant and anchor positioning fallback."
      :native-html="comboboxNativeHtml"
      :vue-code="comboboxVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Find a node" hint="Try typing 'gw', 'cache' or 'pi'.">
            <AeCombobox
              v-model="singleNode"
              :options="nodeOptions"
              placeholder="Name, IP or role"
            />
          </AeField>
          <AeField label="Target nodes (multi)">
            <AeCombobox
              v-model="multiNodes"
              :options="nodeOptions"
              multiple
              placeholder="Pick nodes"
            />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Combobox (grouped options)"
      description="Options with a group render under a non-selectable heading (role group labelled by it). Search matches the heading too, empty groups hide, disabled options stay visible but skip keyboard navigation."
      :native-html="comboboxGroupsNativeHtml"
      :vue-code="comboboxGroupsVueCode"
    >
      <template #vue>
        <AeField label="Network" hint="Try typing 'midgar'.">
          <AeCombobox
            v-model="groupedNetwork"
            :options="networkOptions"
            placeholder="Find a network"
          />
        </AeField>
      </template>
    </DemoStage>

    <DemoStage
      title="FilterSelect (grouped multi-select parity)"
      description="Native Helpers mountFilterSelect() and Vue AeFilterSelect<T> share Headless Core grouping, tri-state group select-all, automatic search past eight options, count badge, and clear action."
      :native-html="filterSelectNativeHtml"
      :html-code="filterSelectHtmlCode"
      :vue-code="filterSelectVueCode"
      @native-ready="onFilterSelectNativeReady"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeFilterSelect v-model="selectedActions" label="Action" :options="actionOptions" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="TagsInput"
      description="Enter or comma adds a chip, Backspace removes the last chip, pasting splits comma or newline lists, duplicates are ignored, and maxTags / maxLength surface a clear inline error."
      :native-html="tagsNativeHtml"
      :vue-code="tagsVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Topics" hint="Enter or comma adds. Backspace removes the last chip.">
            <AeTagsInput v-model="topics" name="topics" placeholder="Add a topic" />
          </AeField>
          <AeField label="Allowed origins (limits)" hint="Up to 3 origins, 28 characters each.">
            <AeTagsInput
              v-model="limitedTags"
              :max-tags="3"
              :max-length="28"
              placeholder="https://service.example"
            />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
