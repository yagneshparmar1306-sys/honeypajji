"use client";

import { useEffect, useRef } from "react";

interface YouTubePlayerProps {
  videoId: string;
  startSeconds: number;
  autoplay: boolean;
  onReady: (player: YT.Player) => void;
  onStateChange: (state: number) => void;
  onError: (errorCode: number) => void;
}

export default function YouTubePlayer({
  videoId,
  startSeconds,
  autoplay,
  onReady,
  onStateChange,
  onError,
}: YouTubePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YT.Player | null>(null);

  const mountedRef = useRef(false);
  const isReadyRef = useRef(false);

  /*
   * Tracks the `videoId@startSeconds` currently loaded/cued into the
   * player so the update effect can skip redundant (re)loads.
   */
  const loadedKeyRef = useRef<string | null>(null);

  const callbacksRef = useRef({
    onReady,
    onStateChange,
    onError,
  });

  const videoIdRef = useRef(videoId);
  const startSecondsRef = useRef(startSeconds);
  const autoplayRef = useRef(autoplay);

  useEffect(() => {
    callbacksRef.current = {
      onReady,
      onStateChange,
      onError,
    };
  }, [onReady, onStateChange, onError]);

  useEffect(() => {
    videoIdRef.current = videoId;
  }, [videoId]);

  useEffect(() => {
    startSecondsRef.current = startSeconds;
  }, [startSeconds]);

  useEffect(() => {
    autoplayRef.current = autoplay;
  }, [autoplay]);

  /*
   * Initialize YouTube IFrame Player safely with React StrictMode and cross-system support.
   */
  useEffect(() => {
    mountedRef.current = true;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let playerInstance: YT.Player | null = null;

    const createPlayer = () => {
      if (!mountedRef.current || !containerRef.current || !window.YT?.Player) {
        return;
      }
      if (playerRef.current) {
        return;
      }

      const safeOrigin =
        typeof window !== "undefined" &&
          window.location?.origin &&
          window.location.origin.startsWith("http")
          ? window.location.origin
          : undefined;

      try {
        playerInstance = new window.YT.Player(containerRef.current, {
          width: "200",
          height: "200",
          videoId: videoIdRef.current,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            enablejsapi: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            ...(safeOrigin ? { origin: safeOrigin } : {}),
          },
          events: {
            onReady: (event: YT.PlayerEvent) => {
              if (!mountedRef.current) return;

              isReadyRef.current = true;
              playerRef.current = event.target;
              callbacksRef.current.onReady(event.target);

              try {
                loadedKeyRef.current = `${videoIdRef.current}@${startSecondsRef.current}`;

                if (autoplayRef.current) {
                  event.target.loadVideoById({
                    videoId: videoIdRef.current,
                    startSeconds: startSecondsRef.current,
                  });
                } else {
                  event.target.cueVideoById({
                    videoId: videoIdRef.current,
                    startSeconds: startSecondsRef.current,
                  });
                }
              } catch {
                // Handled gracefully
              }
            },
            onStateChange: (event: YT.OnStateChangeEvent) => {
              if (!mountedRef.current) return;
              callbacksRef.current.onStateChange(event.data);
            },
            onError: (event: YT.OnErrorEvent) => {
              if (!mountedRef.current) return;
              callbacksRef.current.onError(event.data);
            },
          },
        });
      } catch (err) {
        console.error("YouTube Player init error:", err);
      }
    };

    const loadYouTubeAPI = () => {
      if (window.YT?.Player) {
        createPlayer();
        return;
      }

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.async = true;
        document.head.appendChild(script);
      }

      // Also support official onYouTubeIframeAPIReady callback
      const customWindow = window as unknown as Window & {
        onYouTubeIframeAPIReady?: () => void;
      };
      const previousCallback = customWindow.onYouTubeIframeAPIReady;
      customWindow.onYouTubeIframeAPIReady = () => {
        if (typeof previousCallback === "function") {
          previousCallback();
        }
        createPlayer();
      };

      pollTimer = setInterval(() => {
        if (window.YT?.Player) {
          if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
          }
          createPlayer();
        }
      }, 100);
    };

    loadYouTubeAPI();

    return () => {
      mountedRef.current = false;
      isReadyRef.current = false;

      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }

      if (playerInstance) {
        try {
          playerInstance.destroy();
        } catch {
          // Ignore destruction errors during unmount
        }
        playerInstance = null;
      }
      playerRef.current = null;
    };
  }, []);

  /*
    * Handle dynamic song and time changes.
    *
    * IMPORTANT: `autoplay` is intentionally NOT in the dependency array.
    * The parent flips `autoplay` back to false right after a track starts
    * playing. If that toggle re-ran this effect, it would call
    * cueVideoById() on the currently playing track and stop it. We only
    * want to (re)load/cue when the actual video or start time changes, and
    * we read the latest autoplay intent from a ref at that moment.
    */
  useEffect(() => {
    const player = playerRef.current;
    if (!player || !isReadyRef.current || !videoId) return;

    const loadKey = `${videoId}@${startSeconds}`;
    if (loadedKeyRef.current === loadKey) return;
    loadedKeyRef.current = loadKey;

    try {
      if (autoplayRef.current) {
        player.loadVideoById({
          videoId,
          startSeconds,
        });
      } else {
        player.cueVideoById({
          videoId,
          startSeconds,
        });
      }
    } catch {
      // Ignored if player is transitioning
    }
  }, [videoId, startSeconds]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed bottom-0 right-0 z-0 h-[1px] w-[1px] overflow-hidden opacity-[0.01]"
      aria-hidden="true"
    />
  );
}