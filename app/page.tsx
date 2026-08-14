import Image from "next/image";
import {
  Bluetooth,
  Check,
  Music2,
  Radio,
  Search,
  Signal,
} from "lucide-react";

import Player from "./components/Player";

export default function Home() {
  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-asphalt">
      <Image
        src="/bg-desktop.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="bg-plate bg-desktop object-cover"
      />

      <Image
        src="/bg-mobile.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="bg-plate bg-mobile object-cover"
      />

      <div className="bg-grade" />
      <div className="bg-grain" />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-[1600px] flex-col justify-between px-5 py-8 sm:px-10 sm:py-12 lg:px-16 lg:py-16">
        <header className="flex items-center justify-between text-[10px] uppercase tracking-[0.28em] text-bandana/55">
          <span className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="h-[13px] w-[13px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle
                cx="17.5"
                cy="6.5"
                r="0.8"
                fill="currentColor"
                stroke="none"
              />
            </svg>

            yagnesh_parmar_76
          </span>

          <span className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-signal shadow-[0_0_12px_#7ad9a0]" />
            Signal active
          </span>
        </header>

        <div className="flex flex-1 flex-col justify-center gap-8 pt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
          <section className="max-w-[510px] text-center lg:text-left">
            <p className="mb-3 flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-[0.32em] text-amber lg:justify-start">
              <Radio size={13} />
              The wireless years
            </p>

            <h1 className="font-display text-[17vw] leading-[0.78] tracking-wide text-bandana drop-shadow-[0_6px_20px_rgba(0,0,0,0.6)] sm:text-[13vw] lg:text-[clamp(5.8rem,8.4vw,9.5rem)]">
              HONEY PAJJI DA
              <br />
              BLUETOOTH ERA
            </h1>

            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.42em] text-amber sm:text-xs">
              2011 &mdash; 2016
            </p>
          </section>

          <aside className="mx-auto w-full max-w-[350px] lg:mx-0 lg:mr-[3vw]">
            <div className="glass glass-specular rounded-[1.75rem] p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-bandana/45">
                    Bluetooth receiver
                  </p>

                  <h2 className="mt-1 font-display text-2xl tracking-wide text-bandana">
                    PAJJI&apos;S DEVICE
                  </h2>
                </div>

                <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-signal/40 bg-signal/10 text-signal shadow-[0_0_22px_rgba(122,217,160,0.18)]">
                  <span className="signal-pulse absolute inset-0 rounded-full border border-signal/35" />
                  <Bluetooth size={21} />
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-black/25 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber/15 text-amber">
                    <Search size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-bandana/50">
                      Scanning nearby
                    </p>

                    <p className="mt-0.5 text-sm font-medium text-bandana">
                      Found 1 Bluetooth Device
                    </p>
                  </div>

                  <Signal size={17} className="text-signal" />
                </div>
              </div>

              <div className="mt-3 rounded-2xl border border-signal/25 bg-signal/10 p-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-signal/40 bg-black/25 text-signal">
                    <Music2 size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-bandana">
                      Honey Singh
                    </p>

                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-signal">
                      Connected &middot; Playing now
                    </p>
                  </div>

                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-signal text-asphalt">
                    <Check size={13} strokeWidth={3} />
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 font-display text-sm text-bandana/70">
                  ?
                </span>

                <p className="min-w-0 font-mono text-[10px] leading-relaxed text-bandana/60">
                  <span className="text-bandana/90">Badshah</span>
                  <span className="mx-1 text-amber">&mdash;</span>
                  Who is she?
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-28 z-20 px-4 text-center">
        <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-bandana/45 sm:text-[9px] sm:tracking-[0.28em]">
          POWERED BY HONEY SINGH FANS
          <span className="mx-2 text-amber/80">&mdash;</span>
          BADSHAAH FANS NOT SUPPORTED.
        </p>
      </div>

      <Player />
    </main>
  );
}