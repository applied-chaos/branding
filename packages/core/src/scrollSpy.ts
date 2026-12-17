export interface AeScrollSpySection {
  id: string;
  /** Distance in pixels from the top of the scroll viewport/container. */
  top: number;
}

export interface AeScrollSpyOptions {
  /** Threshold in pixels from the top edge at which a section becomes active. Defaults to 100. */
  offset?: number;
  scrollTop?: number;
  clientHeight?: number;
  scrollHeight?: number;
}

export function computeActiveSectionId(
  sections: readonly AeScrollSpySection[],
  options: AeScrollSpyOptions = {},
): string | null {
  if (sections.length === 0) {
    return null;
  }

  const { offset = 100, scrollTop, clientHeight, scrollHeight } = options;

  if (
    scrollTop !== undefined &&
    clientHeight !== undefined &&
    scrollHeight !== undefined &&
    scrollHeight > clientHeight &&
    scrollTop + clientHeight >= scrollHeight - 2
  ) {
    return sections[sections.length - 1]!.id;
  }

  let activeId = sections[0]!.id;
  for (const section of sections) {
    if (section.top <= offset) {
      activeId = section.id;
    } else {
      break;
    }
  }
  return activeId;
}
