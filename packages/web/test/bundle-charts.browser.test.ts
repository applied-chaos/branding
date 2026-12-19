import "@applied-entropy/styles/all.css";
import "@applied-entropy/styles/charts";
import { expect, it } from "vitest";
import { mountFixture } from "../../../tooling/test-helpers/index.js";

it("ae.iife.js mounts [data-ae-chart] on load and exports the chart runtime", async () => {
  const fixture = mountFixture(`
    <div id="bundled" data-ae-chart>
      <script type="application/json">{"title":"Bundled","type":"bar","categories":["A"],"series":[{"name":"Hits","values":[1]}]}</script>
    </div>
  `);
  const bundle = await import("../src/bundle.js");
  expect(typeof bundle.initCharts).toBe("function");
  expect(fixture.root.querySelectorAll("#bundled .ae-chart__bar")).toHaveLength(1);
  fixture.cleanup();
});
