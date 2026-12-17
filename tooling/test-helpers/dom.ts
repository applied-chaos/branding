export interface MountedFixture {
  root: HTMLDivElement;
  cleanup: () => void;
}

export function mountFixture(html = ""): MountedFixture {
  const root = document.createElement("div");
  root.innerHTML = html;
  document.body.append(root);
  return {
    root,
    cleanup: () => {
      root.remove();
    },
  };
}
