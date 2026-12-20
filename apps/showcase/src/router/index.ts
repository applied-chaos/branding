import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from "vue";

export type TopSection =
  "brand-board" | "guidelines" | "foundations" | "components" | "examples" | "platform-kits";

export interface ShowcaseRoute {
  section: TopSection;
  slug: string | null;
  sectionAnchor: string | null;
  path: string;
}

export interface NavItem {
  section: TopSection;
  label: string;
  href: string;
}

export const SHOWCASE_NAV: readonly NavItem[] = [
  { section: "brand-board", label: "Brand Board", href: "#/brand-board" },
  { section: "guidelines", label: "Brand Guidelines", href: "#/guidelines" },
  { section: "foundations", label: "Foundations", href: "#/foundations" },
  { section: "components", label: "Components", href: "#/components" },
  { section: "examples", label: "Examples", href: "#/examples" },
  { section: "platform-kits", label: "Platform Kits", href: "#/platform-kits" },
];

export function parseHashRoute(hash: string): ShowcaseRoute {
  const cleaned = hash.replace(/^#/, "");
  const [rawPath = "", rawQuery = ""] = cleaned.split("?");
  const segments = rawPath
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);

  const params = new URLSearchParams(rawQuery);
  const sectionAnchor = params.get("section");

  const first = segments[0];
  const second = segments[1] ?? null;

  switch (first) {
    case "guidelines":
      return { section: "guidelines", slug: null, sectionAnchor, path: "/guidelines" };
    case "foundations":
      return { section: "foundations", slug: null, sectionAnchor, path: "/foundations" };
    case "components":
      return {
        section: "components",
        slug: second ? decodeURIComponent(second) : null,
        sectionAnchor,
        path: second ? `/components/${second}` : "/components",
      };
    case "examples":
      return {
        section: "examples",
        slug: second ? decodeURIComponent(second) : null,
        sectionAnchor,
        path: second ? `/examples/${second}` : "/examples",
      };
    case "platform-kits":
      return { section: "platform-kits", slug: null, sectionAnchor, path: "/platform-kits" };
    case "brand-board":
    default:
      return { section: "brand-board", slug: null, sectionAnchor, path: "/brand-board" };
  }
}

export interface UseShowcaseRouteReturn {
  readonly route: Readonly<Ref<ShowcaseRoute>>;
  navigate: (path: string, sectionAnchor?: string | null, replace?: boolean) => void;
}

export function useShowcaseRoute(): UseShowcaseRouteReturn {
  const initialHash = typeof window !== "undefined" ? window.location.hash : "";
  const route = ref<ShowcaseRoute>(parseHashRoute(initialHash));

  const syncFromWindow = (): void => {
    if (typeof window === "undefined") {
      return;
    }
    route.value = parseHashRoute(window.location.hash);
  };

  const navigate = (path: string, sectionAnchor: string | null = null, replace = false): void => {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    const query = sectionAnchor ? `?section=${encodeURIComponent(sectionAnchor)}` : "";
    const nextHash = `#${normalized}${query}`;

    if (typeof window !== "undefined") {
      if (replace) {
        window.history.replaceState(window.history.state, "", nextHash);
      } else if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      route.value = parseHashRoute(nextHash);
    } else {
      route.value = parseHashRoute(nextHash);
    }
  };

  onMounted(() => {
    if (typeof window !== "undefined") {
      window.addEventListener("hashchange", syncFromWindow);
    }
  });

  onBeforeUnmount(() => {
    if (typeof window !== "undefined") {
      window.removeEventListener("hashchange", syncFromWindow);
    }
  });

  return {
    route: readonly(route),
    navigate,
  };
}
