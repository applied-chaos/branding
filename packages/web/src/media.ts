import type { AeHandle } from "@applied-entropy/core";
import { queryAllMatching } from "./lifecycle.js";
import {
  createAudioPlayer,
  type AeAudioPlayerHandle,
  type AeAudioPlayerOptions,
  type AeAudioPlayerState,
} from "./media/audioPlayer.js";
import { createCarousel, type AeCarouselHandle, type AeCarouselOptions } from "./media/carousel.js";
import {
  attachLightboxDelegation,
  createLightbox,
  type AeLightboxHandle,
  type AeLightboxOptions,
} from "./media/lightbox.js";
import {
  createTrackList,
  type AeTrackListHandle,
  type AeTrackListOptions,
} from "./media/trackList.js";
import { attachUploadListDelegation, type AeUploadActionDetail } from "./media/uploadList.js";

export {
  createAudioPlayer,
  createCarousel,
  createLightbox,
  createTrackList,
  type AeAudioPlayerHandle,
  type AeAudioPlayerOptions,
  type AeAudioPlayerState,
  type AeCarouselHandle,
  type AeCarouselOptions,
  type AeLightboxHandle,
  type AeLightboxOptions,
  type AeTrackListHandle,
  type AeTrackListOptions,
  type AeUploadActionDetail,
};

export function initMedia(root: ParentNode = document): AeHandle {
  const handles = new Set<AeHandle>();
  const detachLightbox = attachLightboxDelegation(root);
  const detachUploads = attachUploadListDelegation(root);

  function scan(): void {
    for (const carousel of queryAllMatching<HTMLElement>(root, ".ae-carousel")) {
      handles.add(createCarousel(carousel));
    }
    for (const player of queryAllMatching<HTMLElement>(root, ".ae-audio")) {
      handles.add(createAudioPlayer(player));
    }
    for (const list of queryAllMatching<HTMLElement>(root, ".ae-tracklist[data-ae-queue]")) {
      handles.add(createTrackList(list));
    }
  }

  scan();

  let destroyed = false;
  return {
    update() {
      if (destroyed) {
        return;
      }
      scan();
      for (const handle of handles) {
        handle.update();
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      detachLightbox();
      detachUploads();
      for (const handle of handles) {
        handle.destroy();
      }
      handles.clear();
    },
  };
}
