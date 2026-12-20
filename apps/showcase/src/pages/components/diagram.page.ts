import { defineComponentPage } from "../../registry/types.js";
import DiagramDocPage from "./DiagramDocPage.vue";

export default defineComponentPage({
  slug: "diagram",
  title: "Diagram",
  summary:
    "Read-only node-and-edge diagrams on the /diagram Tier 2 subpath: ELK layered layout, nested groups, status chips, orthogonal edges, neighbourhood highlight on hover or focus, and a text alternative.",
  tier: 2,
  subpath: "/diagram",
  category: "Charts and diagrams",
  icon: "network",
  order: 61,
  components: [
    { name: "Network diagram", anchor: "network-topology" },
    { name: "Dependency graph", anchor: "dependency-graph" },
  ],
  component: DiagramDocPage,
});
