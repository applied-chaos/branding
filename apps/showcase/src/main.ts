import "@applied-entropy/styles/all.css";
import "@applied-entropy/tv/styles.css";
import { createAppliedEntropy } from "@applied-entropy/vue";
import { createApp } from "vue";
import App from "./App.vue";
import "./styles/showcase.css";

const app = createApp(App);
app.use(createAppliedEntropy());
app.mount("#app");
