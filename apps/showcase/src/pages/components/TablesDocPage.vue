<script setup lang="ts">
import { moveTableRow, type AeSortDirection } from "@applied-entropy/core";
import { AeButton, AeCard, AeStatus, AeTable, type AeTableColumn } from "@applied-entropy/vue";
import { ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

interface EventRow extends Record<string, unknown> {
  id: string;
  event: string;
  clients: number;
  served: string;
  servedGb: number;
  hitRate: string;
}

interface NodeRow extends Record<string, unknown> {
  id: string;
  name: string;
  status: "online" | "degraded" | "maintenance";
  hitRate: string;
  served: string;
}

interface RuleRow extends Record<string, unknown> {
  id: string;
  name: string;
  source: string;
  port: string;
  action: string;
}

interface RepoRow extends Record<string, unknown> {
  id: string;
  name: string;
  language: string;
  issues: number;
}

const sortableRows: EventRow[] = [
  {
    id: "severn",
    event: "Severn LAN 12",
    clients: 412,
    served: "1.2 TB",
    servedGb: 1200,
    hitRate: "87%",
  },
  {
    id: "cardiff",
    event: "Cardiff Cable Jam",
    clients: 330,
    served: "905 GB",
    servedGb: 905,
    hitRate: "85%",
  },
  {
    id: "brum",
    event: "Brum Bash 7",
    clients: 268,
    served: "640 GB",
    servedGb: 640,
    hitRate: "81%",
  },
  {
    id: "thornbury",
    event: "Thornbury Tuesday",
    clients: 96,
    served: "188 GB",
    servedGb: 188,
    hitRate: "72%",
  },
];

const sortableColumns: AeTableColumn<EventRow>[] = [
  { key: "event", label: "Event", rowHeader: true, sortable: true },
  { key: "clients", label: "Clients", numeric: true, sortable: true },
  {
    key: "served",
    label: "Served",
    numeric: true,
    sortable: true,
    sortValue: (row) => row.servedGb,
  },
  { key: "hitRate", label: "Hit rate", numeric: true, sortable: true },
];

const sortColumn = ref("served");
const sortDirection = ref<AeSortDirection>("descending");

const selectableRows: NodeRow[] = [
  { id: "cache-01", name: "cache-01", status: "online", hitRate: "87%", served: "1.2 TB" },
  { id: "cache-02", name: "cache-02", status: "degraded", hitRate: "64%", served: "812 GB" },
  { id: "cache-03", name: "cache-03", status: "maintenance", hitRate: "n/a", served: "0 GB" },
];

const selectableColumns: AeTableColumn<NodeRow>[] = [
  { key: "name", label: "Node", rowHeader: true },
  { key: "status", label: "Status" },
  { key: "hitRate", label: "Hit rate", numeric: true },
  { key: "served", label: "Served", numeric: true },
];

const selectedNodeKeys = ref<string[]>(["cache-02"]);

const repoRows: RepoRow[] = [
  { id: "atemlib", name: "atemlib", language: "PHP", issues: 6 },
  { id: "musicparty", name: "musicparty", language: "TypeScript", issues: 14 },
  { id: "aperture", name: "aperture", language: "Go", issues: 3 },
  {
    id: "long-name",
    name: "homelabmonitoringgrafanadashboardsstagingcluster",
    language: "Go",
    issues: 1,
  },
];

const repoColumns: AeTableColumn<RepoRow>[] = [
  { key: "name", label: "Repository", rowHeader: true },
  { key: "language", label: "Language" },
  { key: "issues", label: "Open issues", numeric: true },
];

const sortableNative = `<div class="ae-table-wrap" role="region" aria-label="Sortable events (Native)" tabindex="0">
  <table class="ae-table ae-table--hover" data-ae-sortable>
    <caption class="ae-visually-hidden">Events by data served</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="none"><button class="ae-table__sort" type="button">Event <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
        <th scope="col" class="ae-table__num" aria-sort="none"><button class="ae-table__sort" type="button">Clients <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
        <th scope="col" class="ae-table__num" aria-sort="descending"><button class="ae-table__sort" type="button">Served <i class="ae-i ae-i--sm ae-i-sort-descending" aria-hidden="true"></i></button></th>
        <th scope="col" class="ae-table__num" aria-sort="none"><button class="ae-table__sort" type="button">Hit rate <i class="ae-i ae-i--sm ae-i-arrows-sort" aria-hidden="true"></i></button></th>
      </tr>
    </thead>
    <tbody>
      <tr><th scope="row">Severn LAN 12</th><td class="ae-table__num">412</td><td class="ae-table__num" data-sort="1200">1.2 TB</td><td class="ae-table__num">87%</td></tr>
      <tr><th scope="row">Cardiff Cable Jam</th><td class="ae-table__num">330</td><td class="ae-table__num" data-sort="905">905 GB</td><td class="ae-table__num">85%</td></tr>
      <tr><th scope="row">Brum Bash 7</th><td class="ae-table__num">268</td><td class="ae-table__num" data-sort="640">640 GB</td><td class="ae-table__num">81%</td></tr>
      <tr><th scope="row">Thornbury Tuesday</th><td class="ae-table__num">96</td><td class="ae-table__num" data-sort="188">188 GB</td><td class="ae-table__num">72%</td></tr>
    </tbody>
  </table>
</div>`;

const sortableVue = `<AeTable
  :columns="sortableColumns"
  :rows="sortableRows"
  v-model:sort-column="sortColumn"
  v-model:sort-direction="sortDirection"
  caption="Events by data served"
  hover
/>`;

const bulkNative = `<div class="ae-table-root">
  <div class="ae-table-bulk" id="sc-bulk-nodes" role="region" aria-label="Node bulk actions (Native)">
    <span class="ae-table-bulk__count" data-count aria-live="polite">1 selected</span>
    <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button">Drain</button>
    <button class="ae-btn ae-btn--danger-ghost ae-btn--sm" type="button">Remove</button>
  </div>
  <div class="ae-table-wrap" role="region" aria-label="Selectable nodes (Native)" tabindex="0">
    <table class="ae-table ae-table--hover" data-ae-bulk="sc-bulk-nodes">
      <caption class="ae-visually-hidden">lancache nodes</caption>
      <thead>
        <tr>
          <th scope="col" class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select all nodes"></label></th>
          <th scope="col">Node</th>
          <th scope="col">Status</th>
          <th scope="col" class="ae-table__num">Hit rate</th>
          <th scope="col" class="ae-table__num">Served</th>
        </tr>
      </thead>
      <tbody>
        <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-01"></label></td><th scope="row">cache-01</th><td><span class="ae-status ae-status--online">Online</span></td><td class="ae-table__num">87%</td><td class="ae-table__num">1.2 TB</td></tr>
        <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-02" checked></label></td><th scope="row">cache-02</th><td><span class="ae-status ae-status--degraded">Degraded</span></td><td class="ae-table__num">64%</td><td class="ae-table__num">812 GB</td></tr>
        <tr><td class="ae-table__check"><label class="ae-check"><input type="checkbox" aria-label="Select cache-03"></label></td><th scope="row">cache-03</th><td><span class="ae-status ae-status--maintenance">Maintenance</span></td><td class="ae-table__num">n/a</td><td class="ae-table__num">0 GB</td></tr>
      </tbody>
    </table>
  </div>
</div>`;

const bulkVue = `<AeTable
  :columns="selectableColumns"
  :rows="selectableRows"
  v-model:selected-keys="selectedNodeKeys"
  caption="lancache nodes"
  selectable
  hover
>
  <template #cell-status="{ row }"><AeStatus :status="row.status" /></template>
  <template #bulk="{ clearSelection }">
    <AeButton variant="ghost" size="sm">Drain</AeButton>
    <AeButton variant="danger-ghost" size="sm" @click="clearSelection">Clear</AeButton>
  </template>
</AeTable>`;

const variantsNative = `<div class="ae-stack">
  <div class="ae-table-wrap" role="region" aria-label="Linked repositories (Native)" tabindex="0">
    <table class="ae-table ae-table--links ae-table--compact ae-table--bordered ae-table--stack">
      <caption class="ae-visually-hidden">Repositories</caption>
      <thead><tr><th scope="col">Repository</th><th scope="col">Language</th><th scope="col" class="ae-table__num">Open issues</th></tr></thead>
      <tbody>
        <tr><th scope="row"><a class="ae-table__link" href="#/components/tables">atemlib</a></th><td data-label="Language">PHP</td><td class="ae-table__num" data-label="Open issues">6</td></tr>
        <tr><th scope="row"><a class="ae-table__link" href="#/components/tables">musicparty</a></th><td data-label="Language">TypeScript</td><td class="ae-table__num" data-label="Open issues">14</td></tr>
        <tr><th scope="row"><a class="ae-table__link" href="#/components/tables">aperture</a></th><td data-label="Language">Go</td><td class="ae-table__num" data-label="Open issues">3</td></tr>
        <tr><th scope="row"><a class="ae-table__link" href="#/components/tables">homelabmonitoringgrafanadashboardsstagingcluster</a></th><td data-label="Language">Go</td><td class="ae-table__num" data-label="Open issues">1</td></tr>
      </tbody>
    </table>
  </div>
  <div class="ae-table-wrap" role="region" aria-label="Empty clients (Native)" tabindex="0">
    <table class="ae-table">
      <caption class="ae-visually-hidden">Clients</caption>
      <thead><tr><th scope="col">Host</th><th scope="col">Address</th><th scope="col" class="ae-table__num">Downloaded</th></tr></thead>
      <tbody>
        <tr><td class="ae-table__empty" colspan="3">
          <div class="ae-empty ae-empty--sm">
            <span class="ae-empty__icon"><i class="ae-i ae-i-users" aria-hidden="true"></i></span>
            <p class="ae-empty__title">No clients yet</p>
            <p class="ae-empty__text">Clients appear once a download resolves through lancache-dns.</p>
          </div>
        </td></tr>
      </tbody>
    </table>
  </div>
</div>`;

const variantsVue = `<AeTable
  :columns="repoColumns"
  :rows="repoRows"
  :row-href="() => '#/components/tables'"
  caption="Repositories"
  links
  compact
  bordered
  stack
/>
<AeTable
  :columns="emptyColumns"
  :rows="[]"
  caption="Clients"
  empty-icon="users"
  empty-title="No clients yet"
  empty-text="Clients appear once a download resolves through lancache-dns."
/>`;

const ruleRows = ref<RuleRow[]>([
  { id: "web", name: "Web", source: "Any", port: "443", action: "Allow" },
  { id: "ssh", name: "SSH", source: "10.0.0.0/8", port: "22", action: "Allow" },
  { id: "dns", name: "DNS", source: "10.0.0.0/8", port: "53", action: "Allow" },
  { id: "deny", name: "Deny all", source: "Any", port: "Any", action: "Deny" },
]);

const ruleColumns: AeTableColumn<RuleRow>[] = [
  { key: "name", label: "Rule", rowHeader: true },
  { key: "source", label: "Source" },
  { key: "port", label: "Port", numeric: true },
  { key: "action", label: "Action" },
];

const ruleNativeRows = ruleRows.value
  .map(
    (rule) =>
      `        <tr data-key="${rule.id}"><td class="ae-table__handle"><button type="button" class="ae-table__grip" aria-label="Move ${rule.name}" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><i class="ae-i ae-i-grip-vertical" aria-hidden="true"></i></button></td><th scope="row">${rule.name}</th><td>${rule.source}</td><td class="ae-table__num">${rule.port}</td><td>${rule.action}</td></tr>`,
  )
  .join("\n");

const reorderNative = `<div class="ae-table-wrap" role="region" aria-label="Firewall rules (Native)" tabindex="0">
  <table class="ae-table" data-ae-reorder>
    <caption class="ae-visually-hidden">Firewall rules, checked top to bottom</caption>
    <thead>
      <tr>
        <th scope="col" class="ae-table__handle"><span class="ae-visually-hidden">Reorder</span></th>
        <th scope="col">Rule</th>
        <th scope="col">Source</th>
        <th scope="col" class="ae-table__num">Port</th>
        <th scope="col">Action</th>
      </tr>
    </thead>
    <tbody>
${ruleNativeRows}
    </tbody>
  </table>
</div>`;

const reorderVue = `<AeTable
  :columns="ruleColumns"
  :rows="ruleRows"
  caption="Firewall rules, checked top to bottom"
  reorderable
  @reorder="({ from, to }) => (ruleRows = moveTableRow(ruleRows, from, to))"
/>`;

interface ProvisionerRow extends Record<string, unknown> {
  id: string;
  name: string;
  kind: string;
  clusters: number;
}

const siteTables: { site: string; rows: ProvisionerRow[] }[] = [
  {
    site: "Home",
    rows: [
      { id: "wallmarket", name: "wallmarket", kind: "Proxmox", clusters: 3 },
      { id: "sector7", name: "sector7", kind: "Proxmox", clusters: 1 },
    ],
  },
  {
    site: "Colo",
    rows: [
      { id: "junon-provisioner-a", name: "junon-provisioner-a", kind: "Proxmox", clusters: 12 },
    ],
  },
];

const provisionerColumns: AeTableColumn<ProvisionerRow>[] = [
  { key: "name", label: "Provisioner", rowHeader: true, name: true },
  { key: "kind", label: "Kind" },
  { key: "clusters", label: "Clusters", numeric: true },
];

const fixedNativeTable = (
  site: string,
  rows: ProvisionerRow[],
) => `  <section class="ae-card ae-card--flush" aria-label="${site}">
    <header class="ae-card__header"><h3 class="ae-card__title">${site}</h3></header>
    <div class="ae-card__body">
      <div class="ae-table-wrap">
        <table class="ae-table ae-table--fixed">
          <thead><tr><th scope="col" class="ae-table__name">Provisioner</th><th scope="col">Kind</th><th scope="col" class="ae-table__num">Clusters</th></tr></thead>
          <tbody>
${rows.map((row) => `            <tr><th scope="row">${row.name}</th><td>${row.kind}</td><td class="ae-table__num">${row.clusters}</td></tr>`).join("\n")}
          </tbody>
        </table>
      </div>
    </div>
  </section>`;

const fixedNative = `<div class="ae-stack">
${siteTables.map(({ site, rows }) => fixedNativeTable(site, rows)).join("\n")}
</div>`;

const fixedVue = `<AeCard v-for="{ site, rows } in siteTables" :key="site" :title="site" flush>
  <AeTable :columns="provisionerColumns" :rows="rows" :caption="site" fixed />
</AeCard>

// provisionerColumns: name: true takes --ae-table-name-width (30%)
{ key: "name", label: "Provisioner", rowHeader: true, name: true }`;

interface HostRow extends Record<string, unknown> {
  id: string;
  name: string;
  status: "online" | "degraded" | "down";
  uptime: string;
}

const hostRows: HostRow[] = Array.from({ length: 14 }, (_, index) => {
  const name = `edge-${String(index + 1).padStart(2, "0")}`;
  const status = index === 4 ? "degraded" : index === 10 ? "down" : "online";
  return {
    id: name,
    name,
    status,
    uptime: status === "down" ? "None" : `${index * 3 + 2} days`,
  };
});

const hostColumns: AeTableColumn<HostRow>[] = [
  { key: "name", label: "Host", rowHeader: true },
  { key: "status", label: "State" },
  { key: "uptime", label: "Uptime" },
];

const hostNeedsAttention = (row: HostRow): boolean => row.status !== "online";
const hostStatusLabel = { online: "Online", degraded: "Degraded", down: "Down" };

const shortNativeRows = hostRows
  .map(
    (row) =>
      `      <tr${hostNeedsAttention(row) ? " data-attention" : ""}><th scope="row"><a class="ae-table__link" href="#/components/tables">${row.name}</a></th><td data-label="State"><span class="ae-status ae-status--${row.status}">${hostStatusLabel[row.status]}</span></td><td data-label="Uptime">${row.uptime}</td></tr>`,
  )
  .join("\n");

const shortNative = `<div class="ae-table-wrap" role="region" aria-label="Edge hosts (Native)" tabindex="0">
  <table class="ae-table ae-table--stack ae-table--links" id="edge-hosts" data-ae-short>
    <caption class="ae-visually-hidden">Edge hosts</caption>
    <thead><tr><th scope="col">Host</th><th scope="col">State</th><th scope="col">Uptime</th></tr></thead>
    <tbody>
${shortNativeRows}
    </tbody>
  </table>
  <button class="ae-btn ae-btn--ghost ae-table__more" type="button" aria-controls="edge-hosts" data-ae-show-all hidden>Show all ${hostRows.length} hosts</button>
</div>`;

const shortVue = `<AeTable
  :columns="hostColumns"
  :rows="hostRows"
  :row-attention="(row) => row.status !== 'online'"
  show-all-label="Show all 14 hosts"
  :row-href="(row) => \`/hosts/\${row.id}\`"
  caption="Edge hosts"
  links
  stack
>
  <template #cell-status="{ row }"><AeStatus :status="row.status" /></template>
</AeTable>`;

const emptyColumns: AeTableColumn[] = [
  { key: "host", label: "Host", rowHeader: true },
  { key: "address", label: "Address" },
  { key: "downloaded", label: "Downloaded", numeric: true },
];

const propsApi: ApiPropRow[] = [
  {
    name: "columns",
    type: "readonly AeTableColumn<T>[]",
    description:
      "Column definitions including numeric, sortable, sortValue, wrap, rowHeader flags and width. name marks the name column (ae-table__name), which a fixed table sizes to --ae-table-name-width.",
  },
  {
    name: "rows",
    type: "readonly T[]",
    description: "Typed row array rendered by generic AeTable<T>.",
  },
  {
    name: "compact / hover / bordered / links / stack",
    type: "boolean",
    default: "false",
    description:
      "Visual density, hover highlight, column rules, stretched row links, and mobile stacking.",
  },
  {
    name: "alignTop",
    type: "boolean",
    default: "false",
    description:
      "Adds ae-table--top so body cells align to the top, for rows where a cell holds two lines (a name with a sub-line, several addresses).",
  },
  {
    name: "fixed",
    type: "boolean",
    default: "false",
    description:
      "Adds ae-table--fixed: fixed table layout, so tables in separate cards line up when their columns set the same widths.",
  },
  {
    name: "sticky / stickyHeight",
    type: "boolean / string",
    default: "false / 320px",
    description: "Fixes wrapper height and pins thead with sticky positioning.",
  },
  {
    name: "selectable / selectedKeys",
    type: "boolean / string[]",
    default: "false / []",
    description:
      "Adds row checkboxes, indeterminate select-all header, bulk action bar, Shift+click range and Cmd/Ctrl+click row toggle.",
  },
  {
    name: "sortColumn / sortDirection",
    type: "string / AeSortDirection",
    default: "'' / 'none'",
    description: "Two-way bound sort column and aria-sort direction.",
  },
  {
    name: "reorderable / reorderLabel / rowReorderLabel",
    type: "boolean / string / (row: T, index: number) => string",
    default: "false / 'Reorder' / 'Move <first column>'",
    description:
      "Adds a leading grip column; drag a row or press Alt+Arrow Up/Down (Home/End) on its grip. Emits reorder; the parent reorders rows. Not combined with column sorting.",
  },
  {
    name: "rowAttention / showAllLabel",
    type: "(row: T) => boolean / string",
    default: "undefined / 'Show all <n> rows'",
    description:
      "Under 720px, shows only these rows of a table with more than 10 rows (the first 5 when none match), then a Show all button. Selected rows stay visible. Leave rowAttention undefined while a search or filter is active. Ignored when reorderable.",
  },
  {
    name: "rowHref / rowTo",
    type: "(row: T) => string | AeLinkLocation",
    description: "Generates stretched .ae-table__link targets using useLinkComponent().",
  },
  {
    name: "loading / emptyTitle / emptyText",
    type: "boolean / string",
    description: "Skeleton loading rows and empty-state copy inside a full-width cell.",
  },
  {
    name: "columns[].labelHidden / cellClass",
    type: "boolean / string | (row) => string",
    default: "false / -",
    description:
      "Hides a column's header text visually (no phone label either); a function classes each body cell by row.",
  },
  {
    name: "rowSelectable / hideBulk",
    type: "(row) => boolean / boolean",
    default: "- / false",
    description:
      "Disables a row's checkbox and leaves it out of select all; drops the bulk bar when the page has its own.",
  },
  {
    name: "AeTableLink: to / href",
    type: "string | object / string",
    default: "-",
    description: "A table link for a custom cell. Without a destination it is a button.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "sort",
    payload: "AeSortState",
    description: "Emitted when a sortable header button toggles sort direction.",
  },
  {
    name: "reorder",
    payload: "AeTableReorderDetail { from, to, order }",
    description:
      "Emitted when a row is dropped or moved by keyboard; order lists row keys in the new order. Apply it with moveTableRow(rows, from, to).",
  },
  {
    name: "row-click",
    payload: "[row: T, index: number]",
    description: "Emitted when a body row is clicked.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "cell-<key>",
    description: "Custom cell template for a specific column key ({ row, column, value, index }).",
  },
  {
    name: "bulk",
    description:
      "Bulk action controls shown alongside the live selected count ({ selectedKeys, selectedRows, count, clearSelection }).",
  },
  { name: "actions", description: "Trailing row actions column ({ row, index })." },
  { name: "empty", description: "Custom empty state inside the spanning empty cell." },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-sortable",
    values: "table",
    description: "Enables Native Helpers column sorting on th[aria-sort] .ae-table__sort buttons.",
  },
  {
    attribute: "data-sort",
    values: "string | number",
    description: "Optional raw sort key overriding formatted cell text.",
  },
  {
    attribute: "data-ae-bulk",
    values: "<bulk-bar-id>",
    description:
      "Links a checkbox table to its .ae-table-bulk region, syncs [data-count] and indeterminate state, and enables Shift+click range and Cmd/Ctrl+click row selection.",
  },
  {
    attribute: "data-ae-reorder",
    values: "table",
    description:
      "Enables row reordering by the .ae-table__grip in each row: pointer drag or Alt+Arrow Up/Down (Home/End), announced politely. Fires ae:reorder { from, to, order }.",
  },
  {
    attribute: "data-ae-short",
    values: "table",
    description:
      "Under 720px, shortens a table with more than 10 rows to its data-attention rows (the first 5 when there are none) until Show all is used. Needs an id on the table and a [data-ae-show-all] button. Leave it out while a search or filter is active, or call showAll() on the createTable handle; call update() after changing rows. Ignored with data-ae-reorder.",
  },
  {
    attribute: "data-attention",
    values: "tr",
    description: "Marks a row that needs attention, so a shortened table keeps it visible.",
  },
  {
    attribute: "data-ae-show-all",
    values: "button",
    description:
      "The Show all button, linked to its table by aria-controls. Author it hidden: the helper shows it only while the table is shortened.",
  },
  {
    attribute: "data-key",
    values: "string",
    description: "Row identity used in the ae:reorder order (falls back to the row's index).",
  },
  {
    attribute: "data-label",
    values: "string",
    description: "Prefix label displayed before stacked values under 720px.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-table-wrap / --flush / --sticky",
    description: "Card-radius scroll container keeping wide tables inside their box.",
  },
  {
    className: ".ae-table / --compact / --hover / --bordered / --fixed / --links / --stack / --top",
    description:
      "Flat table variants with Panel Sunken 13px semibold headers. Long unbroken names wrap at 24rem. --stack wraps its cells before scrolling, uses tighter padding from 720 to 1100px (where --fixed also sizes columns by content), and stacks under 720px.",
  },
  {
    className: ".ae-table__link",
    description: "Stretched semibold text-colour row link, underlined only on hover or focus.",
  },
  {
    className: ".ae-table__num / __sort / __check / __actions / __empty",
    description:
      "Right-aligned tabular figures, sort trigger, checkbox cell, actions cell, and empty cell.",
  },
  {
    className: ".ae-table__name",
    description:
      "Name column header in a fixed table: width --ae-table-name-width (default 30%), so tables in separate cards line up.",
  },
  {
    className: ".ae-table__handle / __grip",
    description:
      "Reorder cell and its grip button (ae-i-grip-vertical); the dragged row takes the selected tint and the drop point a 2px accent line.",
  },
  {
    className: ".ae-table__more",
    description: "Full-width Show all button under a shortened table; never shown from 720px.",
  },
  {
    className: ".ae-table-bulk / __count",
    description: "Selected-tint bulk action bar with polite live count.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Tables"
    description="Structured flat tables with Panel Sunken headers, tabular numerals, stretched links, sortable columns, bulk row selection, and responsive stacking."
    package-path="@applied-entropy/styles · @applied-entropy/core · @applied-entropy/web · @applied-entropy/vue"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Sortable columns"
      description="Clicking a header button toggles aria-sort, swaps the sort icon, and reorders rows stably using Headless Core."
      :native-html="sortableNative"
      :vue-code="sortableVue"
      stacked
    >
      <template #vue>
        <AeTable
          v-model:sort-column="sortColumn"
          v-model:sort-direction="sortDirection"
          :columns="sortableColumns"
          :rows="sortableRows"
          caption="Events by data served"
          label="Sortable events (Vue)"
          hover
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Row selection and bulk actions"
      description="Header select-all reflects indeterminate partial selection and reveals the bulk action bar with a live count. Shift+click (or Shift+Space) selects or clears the range from the last clicked row; Cmd/Ctrl+click anywhere on a row toggles it without following its link."
      :native-html="bulkNative"
      :vue-code="bulkVue"
      stacked
    >
      <template #vue>
        <AeTable
          v-model:selected-keys="selectedNodeKeys"
          :columns="selectableColumns"
          :rows="selectableRows"
          caption="lancache nodes"
          label="Selectable nodes (Vue)"
          bulk-label="Node bulk actions (Vue)"
          select-all-label="Select all nodes"
          selectable
          hover
        >
          <template #cell-status="{ row }">
            <AeStatus :status="row.status" />
          </template>
          <template #bulk="{ clearSelection }">
            <AeButton variant="ghost" size="sm">Drain</AeButton>
            <AeButton variant="danger-ghost" size="sm" @click="clearSelection">Clear</AeButton>
          </template>
        </AeTable>
      </template>
    </DemoStage>

    <DemoStage
      title="Reorderable rows"
      description="For ordered lists such as firewall rules, checked top to bottom. Drag a row by its grip, or focus the grip and press Alt+Arrow Up or Down."
      :native-html="reorderNative"
      :vue-code="reorderVue"
      stacked
    >
      <template #vue>
        <AeTable
          :columns="ruleColumns"
          :rows="ruleRows"
          caption="Firewall rules, checked top to bottom"
          label="Firewall rules (Vue)"
          reorderable
          @reorder="({ from, to }) => (ruleRows = moveTableRow(ruleRows, from, to))"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Tables that line up across cards"
      description="One table per card with ae-table--fixed. The name column header takes ae-table__name (--ae-table-name-width, 30%) and the rest share what is left, so every card's columns line up whatever the names."
      :native-html="fixedNative"
      :vue-code="fixedVue"
      stacked
    >
      <template #vue>
        <div class="ae-stack">
          <AeCard v-for="{ site, rows } in siteTables" :key="site" :title="site" flush>
            <AeTable
              :columns="provisionerColumns"
              :rows="rows"
              :caption="site"
              :label="`${site} provisioners (Vue)`"
              fixed
            />
          </AeCard>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Long tables on phones"
      description="Under 720px a long table shows only the rows that need attention, or its first 5 rows when none do. Show all brings back every row in its normal order. Use it for lists people check for problems, never for logs or anything read in time order."
      :native-html="shortNative"
      :vue-code="shortVue"
      stacked
    >
      <template #vue>
        <AeTable
          :columns="hostColumns"
          :rows="hostRows"
          :row-attention="hostNeedsAttention"
          show-all-label="Show all 14 hosts"
          :row-href="() => '#/components/tables'"
          caption="Edge hosts"
          label="Edge hosts (Vue)"
          links
          stack
        >
          <template #cell-status="{ row }">
            <AeStatus :status="row.status" />
          </template>
        </AeTable>
      </template>
    </DemoStage>

    <DemoStage
      title="Linked rows, compact bordered stack, and empty state"
      description="Linked rows stretch a semibold text-colour link across the whole row. Long names wrap when rows stack on phones. Empty tables preserve their column headers."
      :native-html="variantsNative"
      :vue-code="variantsVue"
      stacked
    >
      <template #vue>
        <div class="ae-stack">
          <AeTable
            :columns="repoColumns"
            :rows="repoRows"
            :row-href="() => '#/components/tables'"
            caption="Repositories"
            label="Linked repositories (Vue)"
            links
            compact
            bordered
            stack
          />
          <AeTable
            :columns="emptyColumns"
            :rows="[]"
            caption="Clients"
            label="Empty clients (Vue)"
            empty-icon="users"
            empty-title="No clients yet"
            empty-text="Clients appear once a download resolves through lancache-dns."
          />
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
