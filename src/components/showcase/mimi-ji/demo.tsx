import { ArrowUpRight, Download } from 'lucide-react'
import '@fontsource/noto-serif-sc/500.css'
import MimiJi from './index'

const appUrl = `${import.meta.env.BASE_URL}mimi-ji/`

export default function MimiJiDemo() {
  return (
    <div className="grid w-full max-w-[clamp(340px,calc(100dvh-480px),430px)] min-w-0 justify-items-center gap-3 [--mi-overscroll:auto]">
      <div className="flex flex-wrap items-center justify-center gap-x-6 text-[13px] text-secondary">
        <a href={appUrl} target="_blank" rel="noopener" className="flex min-h-8 items-center gap-1 hover:text-ink">
          独立打开咪咪记 <ArrowUpRight size={15} strokeWidth={1.5} />
        </a>
        {import.meta.env.PROD && (
          <a href={appUrl + 'offline.html'} download="咪咪记.html" className="flex min-h-8 items-center gap-1 hover:text-ink">
            <Download size={15} strokeWidth={1.5} /> 下载离线版
          </a>
        )}
      </div>
      <div className="w-full overflow-hidden rounded-[24px] border border-edge [clip-path:inset(0_round_24px)]">
        <MimiJi height="clamp(28rem, calc(100dvh - 386px), 54rem)" photoBase={appUrl} inheritTheme />
      </div>
    </div>
  )
}
