<script setup lang="ts">
import { AeAvatar, AeAvatarStack, type AeAvatarItem } from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiClassRow, ApiPropRow, ApiSlotRow } from "../../components/apiTypes.js";
import { brandAssets } from "../../lib/brandAssets.js";

const avatarSrc = brandAssets.avatar;

const teamMembers: AeAvatarItem[] = [
  { name: "Priya Nair" },
  { name: "Tomasz Wrona" },
  { name: "Sam Okafor", accent: true },
  { name: "Jess", src: avatarSrc },
  { name: "Maya Lindqvist" },
  { name: "Ben Hartley" },
  { name: "Ana Costa" },
  { name: "Dev Patel" },
];

const avatarsNativeHtml = `<div class="ae-stack">
  <div class="ae-cluster">
    <span class="ae-avatar ae-avatar--xs" role="img" aria-label="Priya Nair">PN</span>
    <span class="ae-avatar ae-avatar--sm" role="img" aria-label="Tomasz Wrona">TW</span>
    <span class="ae-avatar" role="img" aria-label="Sam Okafor">SO</span>
    <span class="ae-avatar ae-avatar--lg" role="img" aria-label="Maya Lindqvist">ML</span>
    <span class="ae-avatar ae-avatar--xl" role="img" aria-label="Ben Hartley">BH</span>
    <span class="ae-avatar ae-avatar--accent" role="img" aria-label="Ana Costa">AC</span>
  </div>
  <div class="ae-cluster">
    <span class="ae-avatar" role="img" aria-label="Priya Nair, online">PN<span class="ae-avatar__status ae-avatar__status--online"></span></span>
    <span class="ae-avatar" role="img" aria-label="Tomasz Wrona, away">TW<span class="ae-avatar__status ae-avatar__status--away"></span></span>
    <span class="ae-avatar" role="img" aria-label="Sam Okafor, busy">SO<span class="ae-avatar__status ae-avatar__status--busy"></span></span>
    <span class="ae-avatar" role="img" aria-label="Maya Lindqvist, offline">ML<span class="ae-avatar__status"></span></span>
    <span class="ae-avatar ae-avatar--lg" role="img" aria-label="Jess, online"><img src="${avatarSrc}" alt=""><span class="ae-avatar__status ae-avatar__status--online"></span></span>
  </div>
</div>`;

const avatarsVueCode = `<AeAvatar name="Priya Nair" size="xs" />
<AeAvatar name="Tomasz Wrona" size="sm" />
<AeAvatar name="Sam Okafor" />
<AeAvatar name="Maya Lindqvist" size="lg" />
<AeAvatar name="Ben Hartley" size="xl" />
<AeAvatar name="Ana Costa" accent />

<AeAvatar name="Priya Nair" status="online" />
<AeAvatar name="Tomasz Wrona" status="away" />
<AeAvatar name="Sam Okafor" status="busy" />
<AeAvatar name="Maya Lindqvist" status="offline" />
<AeAvatar name="Jess" :src="avatarSrc" size="lg" status="online" />`;

const stackNativeHtml = `<div class="ae-cluster">
  <div class="ae-avatar-stack" role="group" aria-label="Project members">
    <span class="ae-avatar" role="img" aria-label="Priya Nair">PN</span>
    <span class="ae-avatar" role="img" aria-label="Tomasz Wrona">TW</span>
    <span class="ae-avatar ae-avatar--accent" role="img" aria-label="Sam Okafor">SO</span>
    <span class="ae-avatar" role="img" aria-label="Jess"><img src="${avatarSrc}" alt=""></span>
    <span class="ae-avatar ae-avatar--more" role="img" aria-label="and 4 more">+4</span>
  </div>
  <div class="ae-avatar-stack ae-avatar--sm" role="group" aria-label="Reviewers">
    <span class="ae-avatar" role="img" aria-label="Maya Lindqvist">ML</span>
    <span class="ae-avatar" role="img" aria-label="Ben Hartley">BH</span>
    <span class="ae-avatar ae-avatar--more" role="img" aria-label="and 12 more">+12</span>
  </div>
</div>`;

const stackVueCode = `<AeAvatarStack label="Project members" :items="teamMembers" :max="4" />

<AeAvatarStack label="Reviewers" size="sm" :overflow="12">
  <AeAvatar name="Maya Lindqvist" />
  <AeAvatar name="Ben Hartley" />
</AeAvatarStack>`;

const propsApi: ApiPropRow[] = [
  {
    name: "name / initials / src (AeAvatar)",
    type: "string",
    description:
      "Person or project name (used for aria-label and derived initials), explicit initials override, or image URL with automatic initials fallback.",
  },
  {
    name: "size",
    type: '"xs" | "sm" | "md" | "lg" | "xl"',
    default: '"md"',
    description:
      "Diameter: 20px (xs), 26px (sm), 32px (md), 44px (lg), or 64px (xl). Cascades on AeAvatarStack.",
  },
  {
    name: "accent / more (AeAvatar)",
    type: "boolean / number | string",
    default: "false / undefined",
    description: "Cyan-tinted initials for the current user, or '+N' overflow counter styling.",
  },
  {
    name: "status (AeAvatar)",
    type: '"online" | "away" | "busy" | "offline"',
    description: "Corner status dot automatically reflected in the accessible label.",
  },
  {
    name: "items / max / overflow (AeAvatarStack)",
    type: "AeAvatarItem[] / number / number",
    default: "undefined / 4 / undefined",
    description:
      "Data-driven avatar list with automatic '+N' overflow calculation, or explicit overflow pill in slot mode.",
  },
];

const slotsApi: ApiSlotRow[] = [
  { name: "default (AeAvatar)", description: "Custom fallback content when no image is shown." },
  {
    name: "default (AeAvatarStack)",
    description: "Manual AeAvatar children when items prop is omitted.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-avatar",
    description: "Circular avatar with --xs, --sm, --lg, --xl, --accent, --more modifiers.",
  },
  {
    className: ".ae-avatar__status",
    description: "Lower-right status dot with --online, --away, --busy, --offline modifiers.",
  },
  {
    className: ".ae-avatar-stack",
    description: "Overlapping avatar group; set --ae-avatar-ring to match non-default surfaces.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Avatars and stacks"
    description="Circular avatars represent people or projects with automatic initials fallback, status indicators, and overlapping group stacks."
    package-path="@applied-entropy/vue · @applied-entropy/styles"
    :props-api="propsApi"
    :slots-api="slotsApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Sizes, initials, images, and status"
      description="Repeat status in the accessible label so presence is never conveyed by colour alone."
      :native-html="avatarsNativeHtml"
      :vue-code="avatarsVueCode"
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-cluster">
            <AeAvatar name="Priya Nair" size="xs" />
            <AeAvatar name="Tomasz Wrona" size="sm" />
            <AeAvatar name="Sam Okafor" />
            <AeAvatar name="Maya Lindqvist" size="lg" />
            <AeAvatar name="Ben Hartley" size="xl" />
            <AeAvatar name="Ana Costa" accent />
          </div>
          <div class="ae-cluster">
            <AeAvatar name="Priya Nair" status="online" />
            <AeAvatar name="Tomasz Wrona" status="away" />
            <AeAvatar name="Sam Okafor" status="busy" />
            <AeAvatar name="Maya Lindqvist" status="offline" />
            <AeAvatar name="Jess" :src="avatarSrc" size="lg" status="online" />
          </div>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Avatar stacks"
      description="Show up to four faces and collapse the remainder into a '+N' overflow indicator."
      :native-html="stackNativeHtml"
      :vue-code="stackVueCode"
      surface="sunken"
      style="--ae-avatar-ring: var(--ae-panel-sunken)"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeAvatarStack label="Project members" :items="teamMembers" :max="4" />
          <AeAvatarStack label="Reviewers" size="sm" :overflow="12">
            <AeAvatar name="Maya Lindqvist" />
            <AeAvatar name="Ben Hartley" />
          </AeAvatarStack>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
