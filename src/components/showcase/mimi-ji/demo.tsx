import { ArrowUpRight } from 'lucide-react'
import '@fontsource/noto-serif-sc/500.css'
import MimiJi from './index'

const appUrl = `${import.meta.env.BASE_URL}mimi-ji/`

export default function MimiJiDemo() {
  return (
    <div className="grid w-full max-w-[clamp(340px,calc(100dvh-480px),430px)] min-w-0 justify-items-center gap-3">
      <div className="w-full overflow-hidden rounded-[24px] border border-edge [clip-path:inset(0_round_24px)]">
        <MimiJi height="clamp(28rem, calc(100dvh - 370px), 54rem)" photoBase={appUrl} inheritTheme />
      </div>
      <a href={appUrl} target="_blank" rel="noopener" className="flex items-center gap-1 text-xs text-muted hover:text-ink">
        独立打开咪咪记 <ArrowUpRight size={14} strokeWidth={1.5} />
      </a>
    </div>
  )
}
