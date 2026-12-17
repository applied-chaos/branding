import "@applied-entropy/styles";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { init } from "@applied-entropy/web";
import { createApp } from "vue";
import App from "./App.vue";

init();

const app = createApp(App);
app.use(createAppliedEntropy());
app.mount("#app");
