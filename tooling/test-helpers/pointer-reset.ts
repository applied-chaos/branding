import { userEvent } from "vitest/browser";
import { beforeEach } from "vitest";

// The real pointer persists across test files; a stray hover can trigger :hover/:has() styles in an unrelated test
beforeEach(async () => {
  await userEvent.unhover(document.body);
});
