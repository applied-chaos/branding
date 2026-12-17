<script setup lang="ts">
import {
  AeButton,
  AeCheckbox,
  AeField,
  AeFieldset,
  AeIcon,
  AeInput,
  AeRadio,
  AeSelect,
  AeWizard,
  useTheme,
  type AeWizardStepInput,
} from "@applied-entropy/vue";
import { computed, reactive, ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { isDark, toggleTheme } = useTheme();

const steps: AeWizardStepInput[] = [
  { id: "hardware", label: "Hardware" },
  { id: "network", label: "Network" },
  { id: "storage", label: "Storage" },
  { id: "services", label: "Services" },
  { id: "review", label: "Review" },
];

const form = reactive({
  host: "",
  cpu: "",
  ram: "",
  ip: "",
  gw: "",
  dns: "1.1.1.1",
  link: "10 GbE",
  path: "/srv/lancache/disk1",
  size: "",
  slice: "1",
  steam: true,
  epic: true,
  bnet: false,
  riot: false,
  xbox: false,
  stats: true,
});

const errors = reactive<Record<string, string | undefined>>({});
const currentStep = ref<string | undefined>("hardware");

const ipv4Re = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/;

const selectedServices = computed(() => {
  const names: string[] = [];
  if (form.steam) names.push("Steam");
  if (form.epic) names.push("Epic Games");
  if (form.bnet) names.push("Battle.net");
  if (form.riot) names.push("Riot");
  if (form.xbox) names.push("Xbox");
  return names;
});

function validateStep(stepId: string): boolean {
  if (stepId === "hardware") {
    errors.host = /^[a-z][a-z0-9-]{2,30}$/.test(form.host.trim())
      ? undefined
      : "Use lowercase letters, numbers and hyphens, starting with a letter.";
    errors.cpu = form.cpu ? undefined : "Choose a CPU core count.";
    const ramNum = Number(form.ram);
    errors.ram =
      form.ram !== "" && !Number.isNaN(ramNum) && ramNum >= 16 && ramNum <= 1024
        ? undefined
        : "Use at least 16 GB.";
    return !errors.host && !errors.cpu && !errors.ram;
  }

  if (stepId === "network") {
    errors.ip = ipv4Re.test(form.ip.trim()) ? undefined : "Enter an address like 10.20.0.14.";
    errors.gw = ipv4Re.test(form.gw.trim()) ? undefined : "Enter an address like 10.20.0.1.";
    errors.dns = ipv4Re.test(form.dns.trim()) ? undefined : "Enter an address like 1.1.1.1.";
    return !errors.ip && !errors.gw && !errors.dns;
  }

  if (stepId === "storage") {
    errors.path = /^\/\S+$/.test(form.path.trim())
      ? undefined
      : "Use an absolute path with no spaces.";
    const sizeNum = Number(form.size);
    errors.size =
      form.size !== "" && !Number.isNaN(sizeNum) && sizeNum >= 1 && sizeNum <= 200
        ? undefined
        : "Choose between 1 and 200 TB.";
    return !errors.path && !errors.size;
  }

  if (stepId === "services") {
    errors.services =
      selectedServices.value.length > 0 ? undefined : "Choose at least one service.";
    return !errors.services;
  }

  return true;
}

function resetForm(): void {
  form.host = "";
  form.cpu = "";
  form.ram = "";
  form.ip = "";
  form.gw = "";
  form.dns = "1.1.1.1";
  form.link = "10 GbE";
  form.path = "/srv/lancache/disk1";
  form.size = "";
  form.slice = "1";
  form.steam = true;
  form.epic = true;
  form.bnet = false;
  form.riot = false;
  form.xbox = false;
  form.stats = true;
  for (const key of Object.keys(errors)) {
    errors[key] = undefined;
  }
}
</script>

<template>
  <div class="sc-ex-onboarding">
    <hr class="ae-spectrum-rule" />
    <header class="sc-ex-onboarding__head">
      <a
        class="sc-ex-onboarding__brand"
        href="#/examples/dashboard"
        aria-label="Applied Entropy"
        @click.prevent="emit('navigate', '/examples/dashboard')"
      >
        <img
          class="ae-logo--light"
          :src="brandAssets.markSmall"
          alt="Applied Entropy"
          width="26"
          height="26"
        />
        <img
          class="ae-logo--dark"
          :src="brandAssets.markSmallReversed"
          alt="Applied Entropy"
          width="26"
          height="26"
        />
      </a>
      <h1 class="ae-app__title">Set up your first lancache node</h1>
      <AeButton
        variant="quiet"
        icon-only
        :icon="isDark ? 'sun' : 'moon'"
        :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
        @click="toggleTheme()"
      />
      <AeButton variant="quiet" href="#/examples" @click.prevent="emit('navigate', '/examples')">
        Examples
      </AeButton>
      <AeButton
        variant="ghost"
        href="#/examples/dashboard"
        @click.prevent="emit('navigate', '/examples/dashboard')"
      >
        Save and exit
      </AeButton>
    </header>

    <main id="main" class="sc-ex-onboarding__body" tabindex="-1">
      <AeWizard
        v-model:current-step="currentStep"
        :steps="steps"
        page
        label="Set up your first lancache node"
        final-label="Create node"
        :validate-step="validateStep"
        @reset="resetForm"
      >
        <template #hardware>
          <h2 class="ae-wizard__title" tabindex="-1">Hardware</h2>
          <p class="ae-wizard__intro">
            Describe the machine this node runs on. Five short steps, about three minutes. Use Save
            and exit to leave and come back to it later.
          </p>
          <div class="ae-wizard__fields">
            <AeField
              label="Hostname"
              hint="Shown in the dashboard and in log lines."
              :error="errors.host"
              required
            >
              <AeInput
                v-model="form.host"
                name="host"
                placeholder="lancache-01"
                autocomplete="off"
              />
            </AeField>
            <AeField label="CPU cores" :error="errors.cpu" required>
              <AeSelect
                v-model="form.cpu"
                name="cpu"
                placeholder="Choose"
                :options="[
                  { value: '8 cores', label: '8 cores' },
                  { value: '16 cores', label: '16 cores' },
                  { value: '32 cores', label: '32 cores' },
                ]"
              />
            </AeField>
            <AeField label="Memory (GB)" :error="errors.ram" required>
              <AeInput
                v-model="form.ram"
                name="ram"
                type="number"
                inputmode="numeric"
                placeholder="64"
              />
            </AeField>
          </div>
        </template>

        <template #network>
          <h2 class="ae-wizard__title" tabindex="-1">Network</h2>
          <p class="ae-wizard__intro">Clients are pointed at this address through DNS.</p>
          <div class="ae-wizard__fields">
            <AeField label="IPv4 address" :error="errors.ip" required>
              <AeInput
                v-model="form.ip"
                name="ip"
                mono
                inputmode="decimal"
                placeholder="10.20.0.14"
              />
            </AeField>
            <AeField label="Gateway" :error="errors.gw" required>
              <AeInput
                v-model="form.gw"
                name="gw"
                mono
                inputmode="decimal"
                placeholder="10.20.0.1"
              />
            </AeField>
            <AeField label="Upstream DNS" :error="errors.dns" required>
              <AeInput v-model="form.dns" name="dns" mono inputmode="decimal" />
            </AeField>
            <AeField label="Uplink speed">
              <AeSelect
                v-model="form.link"
                name="link"
                :options="[
                  { value: '1 GbE', label: '1 GbE' },
                  { value: '10 GbE', label: '10 GbE' },
                  { value: '25 GbE', label: '25 GbE' },
                ]"
              />
            </AeField>
          </div>
        </template>

        <template #storage>
          <h2 class="ae-wizard__title" tabindex="-1">Storage</h2>
          <p class="ae-wizard__intro">Where cached game files are kept.</p>
          <div class="ae-wizard__fields">
            <AeField label="Cache path" :error="errors.path" required>
              <AeInput v-model="form.path" name="path" mono />
            </AeField>
            <AeField
              label="Cache size (TB)"
              hint="About 4 TB per 100 players."
              :error="errors.size"
              required
            >
              <AeInput
                v-model="form.size"
                name="size"
                type="number"
                inputmode="decimal"
                placeholder="4"
              />
            </AeField>
            <AeFieldset legend="Slice size">
              <div class="ae-check-group ae-check-group--inline">
                <AeRadio v-model="form.slice" name="ob-slice" value="1">1 MB</AeRadio>
                <AeRadio v-model="form.slice" name="ob-slice" value="4">4 MB</AeRadio>
                <AeRadio v-model="form.slice" name="ob-slice" value="8">8 MB</AeRadio>
              </div>
            </AeFieldset>
          </div>
        </template>

        <template #services>
          <h2 class="ae-wizard__title" tabindex="-1">Services</h2>
          <p class="ae-wizard__intro">Pick the launchers this node should cache.</p>
          <div class="ae-wizard__fields">
            <AeFieldset legend="Services to cache" :error="errors.services">
              <div class="ae-check-group">
                <AeCheckbox v-model="form.steam">Steam</AeCheckbox>
                <AeCheckbox v-model="form.epic">Epic Games</AeCheckbox>
                <AeCheckbox v-model="form.bnet">Battle.net</AeCheckbox>
                <AeCheckbox v-model="form.riot">Riot</AeCheckbox>
                <AeCheckbox v-model="form.xbox">Xbox</AeCheckbox>
              </div>
            </AeFieldset>
            <div class="ae-field--full">
              <AeCheckbox v-model="form.stats">
                Send hit and miss stats to the dashboard
              </AeCheckbox>
            </div>
          </div>
        </template>

        <template #review="{ goTo }">
          <h2 class="ae-wizard__title" tabindex="-1">Review</h2>
          <p class="ae-wizard__intro">
            Check the details. Use Edit to change a step; your answers are kept.
          </p>
          <div class="ae-wizard__summary">
            <section class="ae-wizard__group">
              <div class="ae-wizard__group-head">
                <h3>Hardware</h3>
                <AeButton variant="quiet" size="sm" @click="goTo(0)">Edit</AeButton>
              </div>
              <dl class="ae-dl">
                <div>
                  <dt>Hostname</dt>
                  <dd>{{ form.host || "–" }}</dd>
                </div>
                <div>
                  <dt>CPU cores</dt>
                  <dd>{{ form.cpu || "–" }}</dd>
                </div>
                <div>
                  <dt>Memory</dt>
                  <dd>{{ form.ram ? `${form.ram} GB` : "–" }}</dd>
                </div>
              </dl>
            </section>
            <section class="ae-wizard__group">
              <div class="ae-wizard__group-head">
                <h3>Network</h3>
                <AeButton variant="quiet" size="sm" @click="goTo(1)">Edit</AeButton>
              </div>
              <dl class="ae-dl">
                <div>
                  <dt>IPv4 address</dt>
                  <dd>{{ form.ip || "–" }}</dd>
                </div>
                <div>
                  <dt>Gateway</dt>
                  <dd>{{ form.gw || "–" }}</dd>
                </div>
                <div>
                  <dt>Upstream DNS</dt>
                  <dd>{{ form.dns }}</dd>
                </div>
                <div>
                  <dt>Uplink speed</dt>
                  <dd>{{ form.link }}</dd>
                </div>
              </dl>
            </section>
            <section class="ae-wizard__group">
              <div class="ae-wizard__group-head">
                <h3>Storage</h3>
                <AeButton variant="quiet" size="sm" @click="goTo(2)">Edit</AeButton>
              </div>
              <dl class="ae-dl">
                <div>
                  <dt>Cache path</dt>
                  <dd>{{ form.path }}</dd>
                </div>
                <div>
                  <dt>Cache size</dt>
                  <dd>{{ form.size ? `${form.size} TB` : "–" }}</dd>
                </div>
                <div>
                  <dt>Slice size</dt>
                  <dd>{{ form.slice }} MB</dd>
                </div>
              </dl>
            </section>
            <section class="ae-wizard__group">
              <div class="ae-wizard__group-head">
                <h3>Services</h3>
                <AeButton variant="quiet" size="sm" @click="goTo(3)">Edit</AeButton>
              </div>
              <dl class="ae-dl">
                <div>
                  <dt>Services</dt>
                  <dd>{{ selectedServices.join(", ") || "None" }}</dd>
                </div>
                <div>
                  <dt>Send stats to dashboard</dt>
                  <dd>{{ form.stats ? "Yes" : "No" }}</dd>
                </div>
              </dl>
            </section>
          </div>
        </template>

        <template #success="{ reset }">
          <div class="ae-wizard__success">
            <span class="ae-wizard__success-icon">
              <AeIcon name="circle-check" />
            </span>
            <h2 class="ae-wizard__title" tabindex="-1">Node created</h2>
            <p>
              Point your DNS at the node and clients will start filling the cache on their next
              download. This is a demo, so nothing was created.
            </p>
            <div class="ae-cluster">
              <AeButton variant="ghost" @click="reset()">Set up another node</AeButton>
            </div>
          </div>
        </template>
      </AeWizard>
    </main>
  </div>
</template>
