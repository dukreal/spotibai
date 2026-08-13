export default function MobileGate() {
  return (
    <div className="flex h-dvh w-screen flex-col items-center justify-center bg-black px-8 text-center md:hidden">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#E22134]">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <line x1="12" y1="18" x2="12" y2="18" />
        </svg>
      </div>
      <h1 className="mb-2 text-2xl font-bold text-white">Spotibai is desktop only</h1>
      <p className="max-w-xs text-sm leading-relaxed text-[#a7a7a7]">
        This experience isn&apos;t supported on mobile yet. Open Spotibai on a larger
        screen to keep listening.
      </p>
    </div>
  )
}
