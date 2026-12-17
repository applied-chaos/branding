import type { AeHandle } from "@applied-entropy/core";
import {
  clampMediaIndex,
  computeSeekProgress,
  computeSeekTime,
  formatMediaTime,
  parseMediaTime,
  stepMediaIndex,
  type AeTrackItem,
} from "@applied-entropy/core/media";

export interface AeAudioPlayerState {
  playing: boolean;
  muted: boolean;
  currentTime: number;
  duration: number;
  activeTrackIndex: number;
}

export interface AeAudioPlayerOptions {
  tracks?: readonly AeTrackItem[];
  activeTrackIndex?: number;
  duration?: number | string;
  onChange?: (state: AeAudioPlayerState) => void;
}

export interface AeAudioPlayerHandle extends AeHandle<AeAudioPlayerOptions> {
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  setMuted: (muted: boolean) => void;
  toggleMute: () => void;
  selectTrack: (index: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  getState: () => AeAudioPlayerState;
}

const activePlayers = new WeakMap<HTMLElement, AeAudioPlayerHandle>();

export function createAudioPlayer(
  el: HTMLElement,
  options: AeAudioPlayerOptions = {},
): AeAudioPlayerHandle {
  const existing = activePlayers.get(el);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let currentOptions: AeAudioPlayerOptions = { ...options };
  let tracks: AeTrackItem[] = [...(options.tracks ?? [])];
  let destroyed = false;

  const initialDurationEl = el.querySelector<HTMLElement>("[data-ae-audio-duration]");
  const initialDuration =
    parseMediaTime(options.duration) ||
    parseMediaTime(el.dataset.duration) ||
    parseMediaTime(initialDurationEl?.textContent ?? undefined);

  const state: AeAudioPlayerState = {
    playing: el.hasAttribute("data-playing"),
    muted: el.hasAttribute("data-muted"),
    currentTime: 0,
    duration: initialDuration,
    activeTrackIndex:
      tracks.length > 0 ? clampMediaIndex(options.activeTrackIndex ?? 0, tracks.length) : -1,
  };

  const controller = new AbortController();
  const { signal } = controller;

  const getAudioEl = (): HTMLAudioElement | null => el.querySelector<HTMLAudioElement>("audio");

  function setIcon(button: HTMLElement | null, iconName: string): void {
    const iconEl = button?.querySelector<HTMLElement>(".ae-i");
    if (!iconEl) {
      return;
    }
    for (const cls of Array.from(iconEl.classList)) {
      if (cls.startsWith("ae-i-") && cls !== "ae-i--sm" && cls !== "ae-i--lg") {
        iconEl.classList.remove(cls);
      }
    }
    iconEl.classList.add(`ae-i-${iconName}`);
  }

  function applyTrackMetadata(): void {
    if (state.activeTrackIndex < 0) {
      return;
    }
    const track = tracks[state.activeTrackIndex];
    if (!track) {
      return;
    }
    const titleEl = el.querySelector<HTMLElement>(".ae-audio__title");
    const artistEl = el.querySelector<HTMLElement>(".ae-audio__artist");
    const artEl = el.querySelector<HTMLImageElement>(".ae-audio__art");
    if (titleEl) {
      titleEl.textContent = track.title;
    }
    if (artistEl && track.artist !== undefined) {
      artistEl.textContent = track.artist;
    }
    if (artEl && track.artwork) {
      artEl.src = track.artwork;
    }
    const parsedDuration = parseMediaTime(track.duration);
    if (parsedDuration > 0) {
      state.duration = parsedDuration;
    }
    const audioEl = getAudioEl();
    if (audioEl && track.src && audioEl.getAttribute("src") !== track.src) {
      audioEl.src = track.src;
    }
  }

  function emitChange(): void {
    const snapshot: AeAudioPlayerState = { ...state };
    currentOptions.onChange?.(snapshot);
    el.dispatchEvent(
      new CustomEvent<AeAudioPlayerState>("ae-audio:change", {
        bubbles: true,
        detail: snapshot,
      }),
    );
  }

  function render(): void {
    el.toggleAttribute("data-playing", state.playing);
    el.toggleAttribute("data-muted", state.muted);

    const playBtn = el.querySelector<HTMLButtonElement>("[data-ae-audio-play]");
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", String(state.playing));
      playBtn.setAttribute("aria-label", state.playing ? "Pause" : "Play");
      setIcon(playBtn, state.playing ? "player-pause" : "player-play");
    }

    const muteBtn = el.querySelector<HTMLButtonElement>("[data-ae-audio-mute]");
    if (muteBtn) {
      muteBtn.setAttribute("aria-pressed", String(state.muted));
      muteBtn.setAttribute("aria-label", state.muted ? "Unmute" : "Mute");
      setIcon(muteBtn, state.muted ? "volume-3" : "volume");
    }

    const currentEl = el.querySelector<HTMLElement>("[data-ae-audio-current]");
    if (currentEl) {
      currentEl.textContent = formatMediaTime(state.currentTime);
    }

    const durationEl = el.querySelector<HTMLElement>("[data-ae-audio-duration]");
    if (durationEl && state.duration > 0) {
      durationEl.textContent = formatMediaTime(state.duration);
    }

    const seekInput = el.querySelector<HTMLInputElement>("[data-ae-audio-seek]");
    if (seekInput) {
      const progress = Math.round(computeSeekProgress(state.currentTime, state.duration));
      seekInput.value = String(progress);
      seekInput.setAttribute("aria-valuetext", formatMediaTime(state.currentTime));
    }

    const prevBtn = el.querySelector<HTMLButtonElement>("[data-ae-audio-prev]");
    const nextBtn = el.querySelector<HTMLButtonElement>("[data-ae-audio-next]");
    if (prevBtn) {
      prevBtn.disabled = tracks.length < 2 || state.activeTrackIndex <= 0;
    }
    if (nextBtn) {
      nextBtn.disabled = tracks.length < 2 || state.activeTrackIndex >= tracks.length - 1;
    }
  }

  function play(): void {
    if (destroyed) {
      return;
    }
    state.playing = true;
    const audioEl = getAudioEl();
    if (audioEl && audioEl.src) {
      void audioEl.play().catch(() => {
        // Ignore headless/autoplay errors so UI state stays testable without audio hardware.
      });
    }
    render();
    emitChange();
  }

  function pause(): void {
    if (destroyed) {
      return;
    }
    state.playing = false;
    const audioEl = getAudioEl();
    if (audioEl) {
      audioEl.pause();
    }
    render();
    emitChange();
  }

  function toggle(): void {
    if (state.playing) {
      pause();
    } else {
      play();
    }
  }

  function seek(seconds: number): void {
    if (destroyed) {
      return;
    }
    const clamped = Math.max(0, state.duration > 0 ? Math.min(seconds, state.duration) : seconds);
    state.currentTime = clamped;
    const audioEl = getAudioEl();
    if (audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      audioEl.currentTime = clamped;
    }
    render();
    emitChange();
  }

  function setMuted(muted: boolean): void {
    if (destroyed) {
      return;
    }
    state.muted = muted;
    const audioEl = getAudioEl();
    if (audioEl) {
      audioEl.muted = muted;
    }
    render();
    emitChange();
  }

  function selectTrack(index: number): void {
    if (destroyed || tracks.length === 0) {
      return;
    }
    state.activeTrackIndex = clampMediaIndex(index, tracks.length);
    state.currentTime = 0;
    applyTrackMetadata();
    render();
    emitChange();
  }

  function stepTrack(delta: number): void {
    if (tracks.length === 0) {
      return;
    }
    const nextIndex = stepMediaIndex(state.activeTrackIndex, delta, tracks.length);
    if (nextIndex !== state.activeTrackIndex) {
      selectTrack(nextIndex);
    }
  }

  el.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      if (target.closest("[data-ae-audio-play]")) {
        toggle();
        return;
      }
      if (target.closest("[data-ae-audio-mute]")) {
        setMuted(!state.muted);
        return;
      }
      if (target.closest("[data-ae-audio-prev]")) {
        stepTrack(-1);
        return;
      }
      if (target.closest("[data-ae-audio-next]")) {
        stepTrack(1);
      }
    },
    { signal },
  );

  el.addEventListener(
    "input",
    (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.matches("[data-ae-audio-seek]")) {
        return;
      }
      const nextTime = computeSeekTime(Number(target.value), state.duration, true);
      seek(nextTime);
    },
    { signal },
  );

  const audioEl = getAudioEl();
  if (audioEl) {
    audioEl.addEventListener(
      "loadedmetadata",
      () => {
        if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
          state.duration = audioEl.duration;
          render();
        }
      },
      { signal },
    );
    audioEl.addEventListener(
      "timeupdate",
      () => {
        state.currentTime = audioEl.currentTime;
        render();
      },
      { signal },
    );
    audioEl.addEventListener(
      "ended",
      () => {
        state.playing = false;
        render();
        emitChange();
      },
      { signal },
    );
  }

  if (tracks.length > 0) {
    applyTrackMetadata();
  }
  render();

  const handle: AeAudioPlayerHandle = {
    play,
    pause,
    toggle,
    seek,
    setMuted,
    toggleMute: () => setMuted(!state.muted),
    selectTrack,
    nextTrack: () => stepTrack(1),
    prevTrack: () => stepTrack(-1),
    getState: () => ({ ...state }),
    update(nextOptions?: Partial<AeAudioPlayerOptions>) {
      if (destroyed) {
        return;
      }
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
        if (nextOptions.tracks !== undefined) {
          tracks = [...nextOptions.tracks];
          state.activeTrackIndex =
            tracks.length > 0
              ? clampMediaIndex(
                  nextOptions.activeTrackIndex ?? Math.max(0, state.activeTrackIndex),
                  tracks.length,
                )
              : -1;
          applyTrackMetadata();
        } else if (nextOptions.activeTrackIndex !== undefined && tracks.length > 0) {
          state.activeTrackIndex = clampMediaIndex(nextOptions.activeTrackIndex, tracks.length);
          applyTrackMetadata();
        }
        if (nextOptions.duration !== undefined) {
          state.duration = parseMediaTime(nextOptions.duration);
        }
      }
      render();
    },
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      controller.abort();
      activePlayers.delete(el);
    },
  };

  activePlayers.set(el, handle);
  return handle;
}
