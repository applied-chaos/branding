<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import {
  AeDropzone,
  AeField,
  AeFileInput,
  AeFormGrid,
  AeOtpInput,
  AeRating,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const size = ref<AeSize>("md");
const otpCode = ref("");
const rating = ref(4);
const configFiles = ref<File[]>([]);
const uploadFiles = ref<File[]>([]);

const otpSizeClass = computed(() => (size.value === "md" ? "" : ` ae-otp--${size.value}`));
const ratingSizeClass = computed(() => (size.value === "md" ? "" : ` ae-rating--${size.value}`));
const inputSizeClass = computed(() => (size.value === "md" ? "" : ` ae-input--${size.value}`));

const otpRatingNativeHtml = computed(
  () => `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <span class="ae-label" id="sc-otp-l">Verification code</span>
    <div class="ae-otp ae-otp--start${otpSizeClass.value}" role="group" aria-labelledby="sc-otp-l" data-ae-otp>
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code" placeholder=" " aria-label="Digit 1 of 6">
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="1" placeholder=" " aria-label="Digit 2 of 6">
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="1" placeholder=" " aria-label="Digit 3 of 6">
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="1" placeholder=" " aria-label="Digit 4 of 6">
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="1" placeholder=" " aria-label="Digit 5 of 6">
      <input class="ae-input ae-otp__digit" inputmode="numeric" pattern="[0-9]*" maxlength="1" placeholder=" " aria-label="Digit 6 of 6">
    </div>
    <p class="ae-help">Paste a 6-digit code to fill every slot automatically.</p>
  </div>
  <div class="ae-field">
    <span class="ae-label" id="sc-rt-l">How was the LAN?</span>
    <div class="ae-rating${ratingSizeClass.value}" role="radiogroup" aria-labelledby="sc-rt-l" data-ae-rating>
      <label><input type="radio" name="sc-rt" value="1" aria-label="1 star"></label>
      <label><input type="radio" name="sc-rt" value="2" aria-label="2 stars"></label>
      <label><input type="radio" name="sc-rt" value="3" aria-label="3 stars"></label>
      <label><input type="radio" name="sc-rt" value="4" aria-label="4 stars" checked></label>
      <label><input type="radio" name="sc-rt" value="5" aria-label="5 stars"></label>
    </div>
    <p class="ae-help">Native radio group with Arrow, Home, and End keyboard support.</p>
  </div>
</div>`,
);

const otpRatingVueCode = computed(
  () => `<AeFormGrid :columns="2">
  <AeField label="Verification code" label-tag="span" hint="Paste a 6-digit code to fill every slot automatically.">
    <AeOtpInput v-model="otpCode" align="start" size="${size.value}" />
  </AeField>
  <AeField label="How was the LAN?" label-tag="span" hint="Native radio group with Arrow, Home, and End keyboard support.">
    <AeRating v-model="rating" size="${size.value}" />
  </AeField>
</AeFormGrid>`,
);

const filesNativeHtml = computed(
  () => `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-file-1">Trainboard config</label>
    <input class="ae-input${inputSizeClass.value} ae-file-input" id="sc-file-1" type="file" accept=".json,.yaml" aria-describedby="sc-file-1-help">
    <p class="ae-help" id="sc-file-1-help">Uses clean-slate .ae-file-input with zero media attachment collision.</p>
  </div>
  <div class="ae-field">
    <span class="ae-label" id="sc-dz-l">Portal background</span>
    <label class="ae-dropzone" aria-labelledby="sc-dz-l">
      <input type="file" accept="image/png,image/jpeg" data-max-size="8 MB" data-max-files="2" multiple title="">
      <i class="ae-i ae-i-upload ae-dropzone__icon" aria-hidden="true"></i>
      <span class="ae-dropzone__title">Drop an image here or <u>choose a file</u></span>
      <span class="ae-dropzone__hint">PNG or JPEG, up to 2 files, 8 MB each.</span>
      <span class="ae-dropzone__status" aria-live="polite"></span>
    </label>
  </div>
</div>`,
);

const filesVueCode = computed(
  () => `<AeFormGrid :columns="2">
  <AeField label="Trainboard config" hint="Uses clean-slate .ae-file-input with zero media attachment collision.">
    <AeFileInput v-model="configFiles" size="${size.value}" accept=".json,.yaml" />
  </AeField>
  <AeField label="Portal background" label-tag="span">
    <AeDropzone
      v-model="uploadFiles"
      accept="image/png,image/jpeg"
      max-size="8 MB"
      :max-files="2"
      multiple
      title="Drop an image here or"
      hint="PNG or JPEG, up to 2 files, 8 MB each."
    />
  </AeField>
</AeFormGrid>`,
);

const propsRows: ApiPropRow[] = [
  {
    name: "AeOtpInput.length / mode",
    type: 'number / "numeric" | "alphanumeric"',
    default: '6 / "numeric"',
    description: "Number of code slots and allowed character filter.",
  },
  {
    name: "AeOtpInput.align",
    type: '"center" | "start"',
    default: '"center"',
    description: "Start-aligns inside left-aligned forms and wizard steps.",
  },
  {
    name: "AeRating.max / allowClear",
    type: "number / boolean",
    default: "5 / false",
    description: "Star count and optional click-again reset to 0.",
  },
  {
    name: "AeFileInput.accept / multiple",
    type: "string / boolean",
    default: "false",
    description: "Native file picker attributes rendered with .ae-file-input.",
  },
  {
    name: "AeDropzone.accept / maxSize / maxFiles",
    type: "string / number | string / number",
    default: "undefined",
    description: "Validates chosen and dropped files with clear inline error feedback.",
  },
];

const eventsRows: ApiEventRow[] = [
  {
    name: "AeOtpInput.complete",
    payload: "string",
    description: "Emitted when every OTP slot is filled.",
  },
  {
    name: "AeDropzone.change / error",
    payload: "File[] / string",
    description: "Emitted on valid file selection or validation failure.",
  },
  {
    name: "ae:otp-complete / ae:dropzone-change / ae:dropzone-error",
    payload: "detail",
    description: "Native Helpers events dispatched by createOtpInput and createDropzone.",
  },
];

const attributesRows: ApiAttributeRow[] = [
  {
    attribute: "data-ae-otp",
    values: 'data-mode="numeric" | "alphanumeric"',
    description:
      "Wires createOtpInput() paste distribution, arrow navigation, and backspace retreat.",
  },
  {
    attribute: "data-ae-rating",
    description: "Wires createRating() Home/End shortcuts and optional clear.",
  },
  {
    attribute: "data-max-size / data-max-files / data-ae-drop",
    values: 'e.g. "8 MB", "3", dropzone-id',
    description: "Dropzone file limits and whole-region drop target forwarding.",
  },
];

const classesRows: ApiClassRow[] = [
  {
    className: ".ae-otp / .ae-otp__digit",
    description: "One-time code row with --sm, --lg, --start, and [data-complete] states.",
  },
  {
    className: ".ae-rating",
    description: "Radio-group star rating with hover preview and --sm / --lg sizes.",
  },
  {
    className: ".ae-file-input",
    description: "Clean-slate 1.0 file input class replacing pre-1.0 .ae-file.",
  },
  {
    className: ".ae-dropzone / .ae-drop-target",
    description: "Dashed drop area with __icon, __title, __hint, __status, and [data-dragover].",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="OTP, rating, file input and dropzone"
    description="Multi-slot OtpInput, accessible radio-group Rating, clean-slate FileInput (.ae-file-input), and drag-and-drop Dropzone with inline validation."
    :props-api="propsRows"
    :events-api="eventsRows"
    :attributes-api="attributesRows"
    :classes-api="classesRows"
  >
    <template #controls>
      <div class="sc-doc__control-group">
        <span class="sc-doc__control-label">Size</span>
        <div class="ae-segmented" role="radiogroup" aria-label="Control size">
          <label><input v-model="size" type="radio" value="sm" /> Small</label>
          <label><input v-model="size" type="radio" value="md" /> Medium</label>
          <label><input v-model="size" type="radio" value="lg" /> Large</label>
        </div>
      </div>
    </template>

    <DemoStage
      title="Verification code (OTP) and star rating"
      description="OtpInput handles paste distribution, auto-advance, ArrowLeft/ArrowRight navigation, and Backspace stepping back. Rating uses native radio buttons with hover preview."
      :native-html="otpRatingNativeHtml"
      :vue-code="otpRatingVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField
            label="Verification code"
            label-tag="span"
            hint="Paste a 6-digit code to fill every slot automatically."
          >
            <AeOtpInput v-model="otpCode" align="start" :size="size" />
          </AeField>
          <AeField
            label="How was the LAN?"
            label-tag="span"
            hint="Native radio group with Arrow, Home, and End keyboard support."
          >
            <AeRating v-model="rating" :size="size" />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="File input and dropzone"
      description="FileInput uses the clean-slate 1.0 .ae-file-input class to eliminate the pre-1.0 .ae-file collision. Dropzone checks accept, maxSize, and maxFiles with inline errors."
      :native-html="filesNativeHtml"
      :vue-code="filesVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField
            label="Trainboard config"
            hint="Uses clean-slate .ae-file-input with zero media attachment collision."
          >
            <AeFileInput v-model="configFiles" :size="size" accept=".json,.yaml" />
          </AeField>
          <AeField label="Portal background" label-tag="span">
            <AeDropzone
              v-model="uploadFiles"
              accept="image/png,image/jpeg"
              max-size="8 MB"
              :max-files="2"
              multiple
              title="Drop an image here or"
              hint="PNG or JPEG, up to 2 files, 8 MB each."
            />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
