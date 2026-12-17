import axe, { type ElementContext, type RunOptions } from "axe-core";

export type AxeCheckOptions = RunOptions;

export async function assertAccessible(
  target: ElementContext,
  options?: AxeCheckOptions,
): Promise<void> {
  const results = await axe.run(target, options ?? {});
  if (results.violations.length === 0) {
    return;
  }

  const summary = results.violations
    .map((violation) => {
      const nodes = violation.nodes.map((node) => node.target.join(" ")).join(", ");
      return `[${violation.impact ?? "unknown"}] ${violation.id}: ${violation.help} (${nodes})`;
    })
    .join("\n");

  throw new Error(`Accessibility violations found:\n${summary}`);
}
