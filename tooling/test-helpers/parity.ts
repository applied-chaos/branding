export const DEFAULT_PARITY_PROPERTIES = [
  "display",
  "boxSizing",
  "fontFamily",
  "fontSize",
  "fontWeight",
  "lineHeight",
  "letterSpacing",
  "color",
  "backgroundColor",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
  "borderTopStyle",
  "borderTopColor",
  "borderRightColor",
  "borderBottomColor",
  "borderLeftColor",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomRightRadius",
  "borderBottomLeftRadius",
  "boxShadow",
  "opacity",
  "gap",
  "alignItems",
  "justifyContent",
] as const;

export type ParityStyleProperty = (typeof DEFAULT_PARITY_PROPERTIES)[number] | (string & {});

export interface ParityOptions {
  properties?: readonly ParityStyleProperty[];
  ignore?: readonly ParityStyleProperty[];
  checkGeometry?: boolean;
  geometryTolerance?: number;
}

export function assertVisualParity(
  nativeEl: Element,
  vueEl: Element,
  options: ParityOptions = {},
): void {
  const {
    properties = DEFAULT_PARITY_PROPERTIES,
    ignore = [],
    checkGeometry = true,
    geometryTolerance = 0.5,
  } = options;

  const ignored = new Set<string>(ignore);
  const nativeStyle = getComputedStyle(nativeEl);
  const vueStyle = getComputedStyle(vueEl);
  const diffs: string[] = [];

  for (const prop of properties) {
    if (ignored.has(prop)) {
      continue;
    }
    const nativeVal = nativeStyle[prop as keyof CSSStyleDeclaration];
    const vueVal = vueStyle[prop as keyof CSSStyleDeclaration];
    if (nativeVal !== vueVal) {
      diffs.push(`${prop}: native="${String(nativeVal)}" vs vue="${String(vueVal)}"`);
    }
  }

  if (checkGeometry) {
    const nativeRect = nativeEl.getBoundingClientRect();
    const vueRect = vueEl.getBoundingClientRect();
    if (Math.abs(nativeRect.width - vueRect.width) > geometryTolerance) {
      diffs.push(
        `width: native=${nativeRect.width.toFixed(2)}px vs vue=${vueRect.width.toFixed(2)}px`,
      );
    }
    if (Math.abs(nativeRect.height - vueRect.height) > geometryTolerance) {
      diffs.push(
        `height: native=${nativeRect.height.toFixed(2)}px vs vue=${vueRect.height.toFixed(2)}px`,
      );
    }
  }

  if (diffs.length > 0) {
    throw new Error(`Native vs Vue visual parity mismatch:\n${diffs.join("\n")}`);
  }
}
