export default function StatusPill() {
  return (
    <div
      className="glass glass-specular absolute right-4 top-4 z-20 flex items-center gap-2 rounded-full px-3 py-1.5 sm:right-6 sm:top-0 sm:px-4 sm:py-2"
      role="status"
    >
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bandana/90 sm:text-xs" >
        Bluetooth connected
      </span>
    </div>
  );
}
