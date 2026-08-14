"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ListMusic,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";

import { tracks } from "@/data/tracks";
import YouTubePlayer from "./YouTubePlayer";

export default function Player() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*
   * True only when a changed track must begin playback.
   * This starts false, so the first song does not autoplay.
   */
  const [autoplayNext, setAutoplayNext] = useState(false);

  const playerRef = useRef<YT.Player | null>(null);

  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentIndexRef = useRef(0);
  const autoplayNextRef = useRef(false);

  const currentTrack = tracks[currentIndex];

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    autoplayNextRef.current = autoplayNext;
  }, [autoplayNext]);

  const getYouTubeId = useCallback((url: string): string | null => {
    if (!url) return null;

    const value = url.trim();

    if (/^[a-zA-Z0-9_-]{11}$/.test(value)) {
      return value;
    }

    try {
      const parsed = new URL(value);
      const hostname = parsed.hostname.toLowerCase();

      if (
        hostname === "youtu.be" ||
        hostname === "www.youtu.be"
      ) {
        const id = parsed.pathname.split("/").filter(Boolean)[0];

        return id || null;
      }

      if (
        hostname === "youtube.com" ||
        hostname === "www.youtube.com" ||
        hostname.endsWith(".youtube.com")
      ) {
        const watchId = parsed.searchParams.get("v");

        if (watchId) {
          return watchId;
        }

        const embedMatch = parsed.pathname.match(
          /\/embed\/([^/?]+)/
        );

        if (embedMatch?.[1]) {
          return embedMatch[1];
        }

        const shortsMatch = parsed.pathname.match(
          /\/shorts\/([^/?]+)/
        );

        if (shortsMatch?.[1]) {
          return shortsMatch[1];
        }

        const liveMatch = parsed.pathname.match(
          /\/live\/([^/?]+)/
        );

        if (liveMatch?.[1]) {
          return liveMatch[1];
        }
      }

      return null;
    } catch {
      return null;
    }
  }, []);

  const videoId = currentTrack
    ? getYouTubeId(currentTrack.youtubeUrl)
    : null;

  const stopProgressTimer = useCallback(() => {
    if (progressTimer.current !== null) {
      clearInterval(progressTimer.current);
      progressTimer.current = null;
    }
  }, []);

  const startProgressTimer = useCallback(() => {
    stopProgressTimer();

    progressTimer.current = setInterval(() => {
      const player = playerRef.current;

      if (!player) return;

      const index = currentIndexRef.current;
      const track = tracks[index];

      if (!track) return;

      try {
        const rawTime = player.getCurrentTime() || 0;

        const start = Number.isFinite(track.startSeconds)
          ? Math.max(0, track.startSeconds)
          : 0;

        const end =
          Number.isFinite(track.endSeconds) &&
          track.endSeconds > start
            ? track.endSeconds
            : player.getDuration();

        const trackDuration = Math.max(0, end - start);

        const visibleTime = Math.max(0, rawTime - start);

        setCurrentTime(
          Math.min(visibleTime, trackDuration)
        );

        setDuration(trackDuration);

        /*
         * Current configured song section has ended.
         * Move to the next track and autoplay it.
         */
        if (end > start && rawTime >= end - 0.15) {
          stopProgressTimer();

          setPlaying(false);

          setAutoplayNext(true);
          autoplayNextRef.current = true;

          setCurrentIndex((current) => {
            if (current >= tracks.length - 1) {
              return 0;
            }

            return current + 1;
          });
        }
      } catch {
        // YouTube may temporarily be unavailable.
      }
    }, 200);
  }, [stopProgressTimer]);

  const handlePlayerReady = useCallback((player: YT.Player) => {
    playerRef.current = player;

    setLoading(false);
    setError("");

    const track = tracks[currentIndexRef.current];

    if (!track) return;

    try {
      const start = Number.isFinite(track.startSeconds)
        ? Math.max(0, track.startSeconds)
        : 0;

      const end = Number.isFinite(track.endSeconds)
        ? track.endSeconds
        : player.getDuration();

      setCurrentTime(0);
      setDuration(Math.max(0, end - start));

      if (start > 0) {
        player.seekTo(start, true);
      }
    } catch {
      setDuration(0);
    }
  }, []);

  const handleStateChange = useCallback(
    (state: number) => {
      /*
       * YouTube.PlayerState.PLAYING
       */
      if (state === 1) {
        setPlaying(true);
        setLoading(false);
        setError("");

        /*
         * The autoplayed track has begun.
         * Reset this flag safely: YouTubePlayer.tsx does not
         * re-cue the video when autoplay changes back to false.
         */
        if (autoplayNextRef.current) {
          autoplayNextRef.current = false;
          setAutoplayNext(false);
        }

        startProgressTimer();
      }

      /*
       * YouTube.PlayerState.PAUSED
       */
      if (state === 2) {
        setPlaying(false);
        setLoading(false);

        stopProgressTimer();
      }

      /*
       * YouTube.PlayerState.ENDED
       */
      if (state === 0) {
        setPlaying(false);

        stopProgressTimer();

        setAutoplayNext(true);
        autoplayNextRef.current = true;

        setCurrentIndex((index) => {
          if (index >= tracks.length - 1) {
            return 0;
          }

          return index + 1;
        });
      }

      /*
       * YouTube.PlayerState.BUFFERING
       */
      if (state === 3) {
        setLoading(true);
      }

      /*
       * YouTube.PlayerState.CUED
       */
      if (state === 5) {
        setLoading(false);
      }
    },
    [startProgressTimer, stopProgressTimer]
  );

  const handleError = useCallback(
    (errorCode: number) => {
      setLoading(false);
      setPlaying(false);

      stopProgressTimer();

      const messages: Record<number, string> = {
        2: "Invalid YouTube video ID.",
        5: "YouTube HTML5 player error.",
        100: "Video not found or removed.",
        101: "Playback restricted by video owner.",
        150: "Playback restricted by video owner.",
      };

      const msg =
        messages[errorCode] ??
        `YouTube playback error (${errorCode}).`;
      setError(`${msg} Skipping to next track...`);

      // Auto-skip unplayable tracks
      setTimeout(() => {
        setAutoplayNext(true);
        autoplayNextRef.current = true;
        setCurrentIndex((index) =>
          index >= tracks.length - 1 ? 0 : index + 1
        );
      }, 2200);
    },
    [stopProgressTimer]
  );

  useEffect(() => {
    stopProgressTimer();

    setCurrentTime(0);
    setDuration(0);
    setPlaying(false);
    setLoading(true);
    setError("");

    return () => {
      stopProgressTimer();
    };
  }, [currentIndex, stopProgressTimer]);

  const togglePlay = () => {
    const player = playerRef.current;

    if (!player) {
      setError("Connecting to player...");
      return;
    }

    try {
      if (playing) {
        player.pauseVideo();
        return;
      }

      setError("");
      const track = tracks[currentIndexRef.current];

      if (!track) return;

      const rawTime = player.getCurrentTime() || 0;

      if (rawTime < track.startSeconds) {
        player.seekTo(track.startSeconds, true);
      }

      if (
        track.endSeconds > 0 &&
        rawTime >= track.endSeconds
      ) {
        player.seekTo(track.startSeconds, true);
      }

      player.playVideo();
    } catch {
      setError("Unable to start playback. Tap to try again.");
    }
  };

  /*
   * Manual Next: load and autoplay the next track.
   */
  const nextTrack = () => {
    stopProgressTimer();

    setAutoplayNext(true);
    autoplayNextRef.current = true;

    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoading(true);
    setError("");

    setCurrentIndex((index) => {
      if (index >= tracks.length - 1) {
        return 0;
      }

      return index + 1;
    });
  };

  /*
   * Manual Previous:
   * - After 3 seconds: restart and play the current song.
   * - Before 3 seconds: load and autoplay the previous track.
   */
  const previousTrack = () => {
    const player = playerRef.current;

    if (currentTime > 3 && player) {
      const track = tracks[currentIndexRef.current];

      try {
        player.seekTo(track?.startSeconds ?? 0, true);
        player.playVideo();

        setCurrentTime(0);
      } catch {
        // Ignore.
      }

      return;
    }

    stopProgressTimer();

    setAutoplayNext(true);
    autoplayNextRef.current = true;

    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoading(true);
    setError("");

    setCurrentIndex((index) => {
      if (index <= 0) {
        return tracks.length - 1;
      }

      return index - 1;
    });
  };

  const seek = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = Number(event.target.value);

    setCurrentTime(value);

    const player = playerRef.current;

    if (!player) return;

    const track = tracks[currentIndexRef.current];

    if (!track) return;

    try {
      player.seekTo(track.startSeconds + value, true);
    } catch {
      // Ignore.
    }
  };

  /*
   * Playlist item click:
   * Selects the song but leaves it paused.
   */
  const selectTrack = (index: number) => {
    if (index === currentIndex) {
      setShowPlaylist(false);
      return;
    }

    stopProgressTimer();

    setAutoplayNext(false);
    autoplayNextRef.current = false;

    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setLoading(true);
    setError("");

    setCurrentIndex(index);
    setShowPlaylist(false);
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  if (!currentTrack) {
    return null;
  }

  return (
    <>
      {videoId ? (
        <YouTubePlayer
          videoId={videoId}
          startSeconds={currentTrack.startSeconds}
          autoplay={autoplayNext}
          onReady={handlePlayerReady}
          onStateChange={handleStateChange}
          onError={handleError}
        />
      ) : (
        <div className="absolute bottom-24 left-1/2 z-50 -translate-x-1/2 text-xs text-red-300">
          Invalid YouTube URL for &quot;{currentTrack.title}&quot;
        </div>
      )}

      <div className="absolute bottom-6 left-1/2 z-30 w-[calc(100%-2rem)] max-w-[680px] -translate-x-1/2">
        <div className="relative flex items-center gap-3 rounded-2xl border border-white/15 bg-black/50 px-3 py-3 shadow-2xl backdrop-blur-xl sm:gap-4 sm:rounded-full sm:px-5">
          <div
            className={`relative hidden h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-black shadow-lg sm:flex ${
              playing
                ? "animate-[spin_4s_linear_infinite]"
                : ""
            }`}
          >
            <div className="absolute inset-1 rounded-full border border-white/10" />

            <div className="absolute inset-[5px] rounded-full bg-gradient-to-br from-cyan-300/40 via-blue-500/30 to-black" />

            <div className="relative z-10 h-3 w-3 rounded-full border border-white/40 bg-black" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-white sm:text-sm">
              {currentTrack.title}
            </div>

            <div className="truncate text-[10px] text-white/50 sm:text-xs">
              {currentTrack.artists}
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 sm:mt-2 sm:gap-2">
              <span className="w-7 text-[9px] text-white/40">
                {formatTime(currentTime)}
              </span>

              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(
                  currentTime,
                  duration || 0
                )}
                onChange={seek}
                disabled={!duration}
                className="h-1 min-w-0 flex-1 cursor-pointer accent-cyan-400 disabled:cursor-default"
                aria-label="Song progress"
              />

              <span className="w-7 text-right text-[9px] text-white/40">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={previousTrack}
              className="rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white sm:p-2"
              aria-label="Previous song"
            >
              <SkipBack size={16} />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              disabled={loading || !videoId}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-black shadow-lg shadow-cyan-400/20 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 sm:w-10"
              aria-label={playing ? "Pause" : "Play"}
            >
              {playing ? (
                <Pause size={16} />
              ) : (
                <Play size={16} />
              )}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              className="rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white sm:p-2"
              aria-label="Next song"
            >
              <SkipForward size={16} />
            </button>

            <button
              type="button"
              onClick={() =>
                setShowPlaylist((value) => !value)
              }
              className="ml-0.5 rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white sm:ml-1 sm:p-2"
              aria-label="Open playlist"
            >
              <ListMusic size={17} />
            </button>
          </div>

          {showPlaylist && (
            <div className="absolute bottom-full left-0 right-0 mb-3 max-h-[55vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/90 p-2 shadow-2xl backdrop-blur-2xl">
              <div className="px-3 py-2 text-[9px] uppercase tracking-[0.25em] text-white/35">
                Honey Pajji Playlist
              </div>

              {tracks.map((track, index) => (
                <button
                  type="button"
                  key={track.id}
                  onClick={() => selectTrack(index)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    index === currentIndex
                      ? "bg-cyan-400/10 text-cyan-300"
                      : "text-white/65 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="w-6 text-[9px] text-white/25">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs">
                      {track.title}
                    </span>

                    <span className="block truncate text-[9px] text-white/35">
                      {track.artists}
                    </span>
                  </span>

                  <span className="text-[9px] text-white/25">
                    {track.year}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {error && (
          <div className="mt-2 text-center text-[10px] text-red-300/80">
            {error}
          </div>
        )}
      </div>
    </>
  );
}