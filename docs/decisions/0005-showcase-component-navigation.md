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

## Consequences
- Adding a demo means adding its entry to the page's `components`; `test/component-nav.browser.test.ts` fails if an anchor has no matching `DemoStage` or `id`.
- `llms.txt` lists each page's components so agents can find them by name.
- Splitting combined pages into one page per component stays possible later without changing links, because links point at the component anchor.
