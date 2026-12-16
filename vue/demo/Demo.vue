<script setup lang="ts">
import { ref } from "vue";
import { AeAlert, AeMenu, AeModal, AeStepper, AeSteps, AeTabs, AeToasts, toast } from "../src";

const tab = ref("overview");
const open = ref(false);
const seats = ref(96);
</script>

<template>
  <main style="max-width: 720px; margin: 2rem auto; display: grid; gap: 1.5rem; padding: 0 1rem">
    <h1>Applied Entropy Vue components</h1>

    <AeAlert tone="warning" title="lan-cache-02 is degraded" dismissible>Disk is 94% full.</AeAlert>

    <AeTabs v-model="tab" label="Sections" :tabs="[{ id: 'overview', label: 'Overview' }, { id: 'clients', label: 'Clients', count: 412 }, { id: 'logs', label: 'Logs' }]">
      <template #overview>Overview panel</template>
      <template #clients>412 clients</template>
      <template #logs>Nothing alarming</template>
    </AeTabs>

    <AeSteps label="Setup" :steps="[{ title: 'Pick a disk', state: 'complete' }, { title: 'Warm the cache', state: 'current', description: '42 of 86' }, { title: 'Check hit rate' }]" />

    <div style="display: flex; gap: 0.75rem; align-items: center">
      <AeMenu label="Actions" :items="[{ type: 'item', id: 'rename', label: 'Rename', icon: 'edit' }, { type: 'divider' }, { type: 'item', id: 'rm', label: 'Remove', icon: 'trash', danger: true }]" @select="id => toast({ title: `Picked ${id}`, tone: 'success' })">
        <template #trigger="{ target }">
          <button class="ae-btn ae-btn--ghost" type="button" :popovertarget="target" aria-haspopup="menu">Actions</button>
        </template>
      </AeMenu>
      <button class="ae-btn" type="button" @click="open = true">Open modal</button>
      <AeStepper v-model="seats" label="Seats" :min="0" :max="128" :step="8" />
    </div>

    <AeModal v-model="open" title="Remove node" description="This cannot be undone.">
      Are you sure?
      <template #footer>
        <button class="ae-btn ae-btn--ghost" type="button" @click="open = false">Cancel</button>
        <button class="ae-btn" type="button" @click="open = false; toast({ title: 'Removed' })">Remove</button>
      </template>
    </AeModal>
    <AeToasts />
  </main>
</template>
