import { cn } from '../../lib/cn'

// The login screen's background: three slow brand-blue glows that wander. Shared by the login,
// the landing page and the app so all of them read as one place.
// No blur filter: the gradients fade out on their own, so only cheap transform animations run.
// `vivid` adds a second cyan glow so the cyan reads clearly (the landing page).
// `soft` keeps it calmer behind dense content (the app), `fixed` pins it to the viewport.
export function Aurora({ soft = false, fixed = false, vivid = false, className }: { soft?: boolean; fixed?: boolean; vivid?: boolean; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none inset-0 z-0 overflow-hidden',
        fixed ? 'fixed' : 'absolute',
        soft && 'opacity-60 dark:opacity-85',
        className,
      )}
    >
      <span
        className="animate-aurora-a absolute -right-[8%] -top-[20%] h-[85vh] w-[60vw] rounded-full opacity-70 will-change-transform"
        style={{ background: 'radial-gradient(ellipse closest-side, #2563eb 0%, transparent 100%)' }}
      />
      <span
        className="animate-aurora-b absolute -bottom-[25%] -left-[8%] h-[80vh] w-[56vw] rounded-full opacity-50 will-change-transform"
        style={{ background: 'radial-gradient(ellipse closest-side, #4f7df9 0%, transparent 100%)' }}
      />
      <span
        className="animate-aurora-c absolute bottom-[5%] right-[15%] h-[60vh] w-[40vw] rounded-full will-change-transform"
        style={{ background: 'radial-gradient(ellipse closest-side, #22d3ee 0%, transparent 100%)' }}
      />
      {vivid && (
        <span
          className="animate-aurora-b absolute -left-[5%] top-[8%] h-[65vh] w-[45vw] rounded-full opacity-55 will-change-transform"
          style={{ background: 'radial-gradient(ellipse closest-side, #22d3ee 0%, transparent 100%)' }}
        />
      )}
    </div>
  )
}
