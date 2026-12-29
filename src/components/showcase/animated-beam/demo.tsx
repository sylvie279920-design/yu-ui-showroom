import { useId, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowRightLeft, Merge, Pause, Play, Split } from 'lucide-react'
import AnimatedBeam, { type BeamMode } from './index'

const modes = [
  { value: 'merge', label: '汇聚', Icon: Merge },
  { value: 'split', label: '分流', Icon: Split },
  { value: 'one-way', label: '单向', Icon: ArrowRight },
  { value: 'two-way', label: '双向', Icon: ArrowRightLeft },
] as const

export default function AnimatedBeamDemo() {
  const [mode, setMode] = useState<BeamMode>('merge')
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()
  const id = useId()
  const toggleLabel = paused ? '继续播放光束' : '暂停光束'

  return (
    <div className="@container grid w-full min-w-0 justify-items-center gap-8 sm:gap-10">
      <AnimatedBeam mode={mode} paused={paused} />
      <div className="flex items-center gap-2 text-xs">
        <div
          role="group"
          aria-label="光束模式"
          className="flex items-center gap-0.5 rounded-xl border border-edge bg-surface p-1 shadow-sm"
        >
          {modes.map(({ value, label, Icon }) => (
            <button
              type="button"
              key={value}
              onClick={() => setMode(value)}
              aria-pressed={mode === value}
              className="relative flex items-center justify-center gap-1.5 rounded-lg px-[min(3cqi,0.75rem)] py-2 text-muted hover:text-ink aria-pressed:text-ink"
            >
              {mode === value && (
                <motion.span
                  layoutId={reduce ? undefined : id}
                  className="absolute inset-0 rounded-lg bg-selected shadow-(--shadow-button)"
                  transition={{ type: 'spring', stiffness: 440, damping: 36 }}
                />
              )}
              <Icon
                size={14}
                className={`relative hidden @min-[22rem]:block ${value === 'merge' || value === 'split' ? 'rotate-90' : ''}`}
              />
              <span className="relative">{label}</span>
            </button>
          ))}
        </div>
        {!reduce && (
          <button
            type="button"
            title={toggleLabel}
            aria-label={toggleLabel}
            onClick={() => setPaused((value) => !value)}
            className="grid size-9 place-items-center rounded-full border border-edge bg-surface text-secondary shadow-sm hover:bg-hover hover:text-ink"
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
      </div>
    </div>
  )
}
