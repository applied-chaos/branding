<script setup lang="ts">
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "./apiTypes.js";

export interface ApiTableProps {
  propsApi?: ApiPropRow[];
  eventsApi?: ApiEventRow[];
  slotsApi?: ApiSlotRow[];
  attributesApi?: ApiAttributeRow[];
  classesApi?: ApiClassRow[];
}

withDefaults(defineProps<ApiTableProps>(), {
  propsApi: () => [],
  eventsApi: () => [],
  slotsApi: () => [],
  attributesApi: () => [],
  classesApi: () => [],
});
</script>

<template>
  <div class="sc-api">
    <section v-if="propsApi.length > 0 || $slots.props" class="sc-api__section">
      <h3>Props</h3>
      <slot name="props">
        <div class="sc-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Prop</th>
                <th scope="col">Type</th>
                <th scope="col">Default</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in propsApi" :key="row.name">
                <td>
                  <code>{{ row.name }}</code>
                </td>
                <td>
                  <code>{{ row.type }}</code>
                </td>
                <td>
                  <code v-if="row.default">{{ row.default }}</code><span v-else class="ae-muted"
                    >Required</span
                  >
                </td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </slot>
    </section>

    <section v-if="eventsApi.length > 0 || $slots.events" class="sc-api__section">
      <h3>Events</h3>
      <slot name="events">
        <div class="sc-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Payload</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in eventsApi" :key="row.name">
                <td>
                  <code>{{ row.name }}</code>
                </td>
                <td>
                  <code v-if="row.payload">{{ row.payload }}</code><span v-else class="ae-muted"
                    >None</span
                  >
                </td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </slot>
    </section>

    <section v-if="slotsApi.length > 0 || $slots.slots" class="sc-api__section">
      <h3>Slots</h3>
      <slot name="slots">
        <div class="sc-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Slot</th>
                <th scope="col">Slot props</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in slotsApi" :key="row.name">
                <td>
                  <code>{{ row.name }}</code>
                </td>
                <td>
                  <code v-if="row.props">{{ row.props }}</code><span v-else class="ae-muted"
                    >None</span
                  >
                </td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </slot>
    </section>

    <section v-if="attributesApi.length > 0 || $slots.attributes" class="sc-api__section">
      <h3><code>data-ae-*</code> Attributes</h3>
      <slot name="attributes">
        <div class="sc-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Attribute</th>
                <th scope="col">Values</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in attributesApi" :key="row.attribute">
                <td>
                  <code>{{ row.attribute }}</code>
                </td>
                <td>
                  <code v-if="row.values">{{ row.values }}</code><span v-else class="ae-muted"
                    >Boolean</span
                  >
                </td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </slot>
    </section>

    <section v-if="classesApi.length > 0 || $slots.classes" class="sc-api__section">
      <h3>CSS Classes</h3>
      <slot name="classes">
        <div class="sc-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in classesApi" :key="row.className">
                <td>
                  <code>{{ row.className }}</code>
                </td>
                <td>{{ row.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </slot>
    </section>
  </div>
</template>
