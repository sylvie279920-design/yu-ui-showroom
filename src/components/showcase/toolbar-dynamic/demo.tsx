import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import ToolbarDynamic, { type BadgeStatus } from './index'

const cycle: BadgeStatus[] = ['loading', 'success', 'warning', 'danger', 'neutral', 'info']

export default function ToolbarDynamicDemo() {
  const reduce = useReducedMotion()
  const [mode, setMode] = useState<'badges' | 'particles'>('badges')
  const [status, setStatus] = useState<BadgeStatus>('loading')
  const [playing, setPlaying] = useState(!reduce)
  const showBadges = mode === 'badges'

  useEffect(() => {
    if (!playing || !showBadges) return
    const timer = window.setInterval(() => {
      setStatus((current) => cycle[(cycle.indexOf(current) + 1) % cycle.length])
    }, 2100)
    return () => window.clearInterval(timer)
  }, [playing, showBadges])

  return (
    <div className="grid w-full min-w-0 justify-items-center gap-9">
      <div className="grid w-full min-w-0 place-items-center">
        <div
          className="col-start-1 row-start-1 min-w-0 max-w-full"
          style={{ visibility: showBadges ? 'visible' : 'hidden' }}
          inert={!showBadges}
          onFocusCapture={() => setPlaying(false)}
        >
          <ToolbarDynamic
            variant="badges"
            value={status}
            announce={!playing}
            onValueChange={(next) => {
              setPlaying(false)
              setStatus(next)
            }}
          />
        </div>
        <div
          className="col-start-1 row-start-1 flex min-w-0 max-w-full justify-center"
          style={{ visibility: showBadges ? 'hidden' : 'visible' }}
          inert={showBadges}
        >
          <ToolbarDynamic variant="particles" />
        </div>
      </div>
      <div role="group" aria-label="预览效果" className="flex items-center gap-2 text-xs">
        <div className="flex rounded-lg border border-edge bg-surface p-0.5">
          {(['badges', 'particles'] as const).map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setMode(variant)}
              aria-pressed={mode === variant}
              className="rounded-md px-2.5 py-1.5 text-muted hover:text-ink aria-pressed:bg-hover aria-pressed:text-ink"
            >
              {variant === 'badges' ? '状态徽章' : '粒子工具栏'}
            </button>
          ))}
        </div>
        {showBadges && (
          <button
            type="button"
            aria-label={playing ? '暂停轮播' : '开始轮播'}
            title={playing ? '暂停轮播' : '开始轮播'}
            onClick={() => setPlaying((current) => !current)}
            className="inline-flex items-center justify-center rounded-lg border border-edge bg-surface p-2 text-secondary hover:bg-hover hover:text-ink"
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
        )}
      </div>
    </div>
  )
}
