import { cn } from '../../lib/cn'

// The login screen's background: three slow brand-blue glows that wander. Shared by the login,
// the landing page and the app so all of them read as one place.
// `soft` keeps it calmer behind dense content (the app), `fixed` pins it to the viewport.
export function Aurora({ soft = false, fixed = false, className }: { soft?: boolean; fixed?: boolean; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'pointer-events-none inset-0 z-0 overflow-hidden blur-[80px]',
        fixed ? 'fixed' : 'absolute',
        soft && 'opacity-60 dark:opacity-85',
        className,
      )}
    >
      <span
        className="animate-aurora-a absolute -right-[8%] -top-[20%] h-[65vh] w-[45vw] rounded-full opacity-70"
        style={{ background: 'radial-gradient(circle, #2563eb 0%, transparent 70%)' }}
      />
      <span
        className="animate-aurora-b absolute -bottom-[25%] -left-[8%] h-[60vh] w-[42vw] rounded-full opacity-50"
        style={{ background: 'radial-gradient(circle, #4f7df9 0%, transparent 70%)' }}
      />
      <span
        className="animate-aurora-c absolute bottom-[5%] right-[15%] h-[45vh] w-[30vw] rounded-full"
        style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
      />
    </div>
  )
}
