import { defineComponent, h, onBeforeUnmount, ref } from "vue";
import App from "../src/App.vue";
import { findComponentPage } from "../src/registry/components.js";

/** Renders a whole family doc page (every demo) for `#/components/<family>`, else the full App. */
export default defineComponent({
  name: "FamilyHost",
  setup() {
    const hash = ref(window.location.hash);
    const sync = (): void => {
      hash.value = window.location.hash;
    };
    window.addEventListener("hashchange", sync);
    onBeforeUnmount(() => window.removeEventListener("hashchange", sync));
    return () => {
      const slug = /^#\/components\/([^?]+)$/.exec(hash.value)?.[1];
      const page = slug ? findComponentPage(slug) : undefined;
      return page ? h(page.component, { key: page.slug }) : h(App);
    };
  },
});
