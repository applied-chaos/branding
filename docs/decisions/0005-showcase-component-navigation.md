# Decision: Showcase Component Navigation by Category and Component

Status: accepted
Date: 2026-12-20

## Context
**Showcase** component docs live on combined pages (`lists-stats-timeline`, `indicators-code`, `steps-wizard`, `loading-states`, …), and the sidebar listed those pages by tier. People and agents could not tell where the wizard, the terminal code block, the spinner and wait row, the empty state or the description list lived without opening pages one by one.

## Decision
1. **Navigate by component, not by page.** Each `*.page.ts` lists its `components` (`{ name, anchor }`, where `anchor` is the `DemoStage` title slugified; `DemoStage` renders that id). The sidebar is an `AeSidebar` with one collapsible section per category and one link per component, deep-linking to `#/components/<page>?section=<anchor>`.
2. **Fixed categories.** `COMPONENT_CATEGORIES` in `apps/showcase/src/registry/components.ts` sets the sidebar order. A page's `category` must be one of them; an entry may override it (the code block sits on the indicators page but is filed under Content and media). Unknown categories fall into "Other", which a test forbids.
3. **Pages and URLs stay as they are.** Existing slugs keep working. `#/components/<alias>` (a component name or anchor such as `wizard` or `description-list`) redirects to the page and section that holds it.
4. **Showcase chrome uses AE components**: `AeSidebar`, `AeSearch` (filter by component name or category) and `AeBreadcrumb` above each doc page.

5. **One page per component** (amended 2026-12-20). Each entry is its own route, `#/components/<slugified name>`. The Components page renders the family page with that entry in focus: `DemoStage` shows only the focused demo, and `ComponentDocFrame` titles the page with the component's name and links to its related components. Old family URLs, with or without `?section=`, redirect (history replace) to the component they name, or to the family's first component. A page with no `components` stays one page under its own slug.
6. **Top bar is `AeNavbar`** (sticky, spectrum rule), with its own menu toggle on narrow screens.

## Consequences
- Adding a demo means adding its entry to the page's `components`; `test/component-nav.browser.test.ts` fails if an anchor has no matching `DemoStage` or `id`.
- `llms.txt` lists each page's components so agents can find them by name.
- The source files stay grouped by family. The API reference on a component page still covers the whole family. Tests that exercise every demo of a family mount the family page directly (`test/familyHost.ts`).
