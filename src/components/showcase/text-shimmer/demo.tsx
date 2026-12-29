import { useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Check, Pause, PencilLine, Play, UnfoldHorizontal } from 'lucide-react'
import TextShimmer from './index'

const colors = [
  {
    name: '银灰',
    swatch: '#9b9ba8',
    base: 'light-dark(#90909b, #84848f)',
    highlight: 'light-dark(#09090e, #fff)',
  },
  {
    name: '海蓝',
    swatch: '#4285ff',
    base: 'light-dark(#2161de, #538dff)',
    highlight: 'light-dark(#a6d9ff, #d2f6ff)',
  },
  {
    name: '紫罗兰',
    swatch: '#9b6aff',
    base: 'light-dark(#7935e6, #a172ff)',
    highlight: 'light-dark(#ecbaff, #ffe2ff)',
  },
]
const speeds = [1, 1.5, 2, 0.5]

export default function TextShimmerDemo() {
  const [text, setText] = useState('Text Shimmer')
  const [editing, setEditing] = useState(false)
  const [color, setColor] = useState(colors[0])
  const [speed, setSpeed] = useState(0)
  const [spread, setSpread] = useState(4)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()
  const toggleLabel = paused ? '继续扫光' : '暂停扫光'

  return (
    <div className="@container grid w-full min-w-0 grid-cols-1 justify-items-center gap-8">
      <div className="relative grid min-h-[1.65em] w-full max-w-xl grid-cols-1 place-items-center text-center text-[clamp(1.6rem,8cqi,2.5rem)] leading-snug font-semibold tracking-[-0.04em]">
        {editing && (
          <input
            aria-label="预览文字"
            autoFocus
            defaultValue={text}
            maxLength={48}
            className="absolute w-full min-w-0 rounded-md border-b border-line bg-transparent text-center"
            onFocus={(event) => event.currentTarget.select()}
            onBlur={(event) => {
              setText(event.currentTarget.value.trim() || text)
              setEditing(false)
            }}
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing) return
              if (event.key === 'Escape') event.currentTarget.value = text
              if (event.key === 'Escape' || event.key === 'Enter') {
                event.preventDefault()
                event.currentTarget.blur()
              }
            }}
          />
        )}
        <button
          type="button"
          className={`group relative min-w-0 max-w-full px-6 ${editing ? 'invisible' : ''}`}
          title="点击编辑文字"
          onClick={() => setEditing(true)}
        >
          <TextShimmer
            as="span"
            baseColor={color.base}
            highlightColor={color.highlight}
            spread={spread}
            paused={paused}
            duration={2 / speeds[speed]}
          >
            {text}
          </TextShimmer>
          <PencilLine
            size={14}
            className="absolute right-0 top-1/2 -translate-y-1/2 text-muted opacity-60 transition-opacity group-hover:opacity-100"
          />
        </button>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <div className="flex items-center gap-[min(2cqi,0.65rem)] rounded-xl border border-edge bg-surface px-1 py-1 shadow-sm @min-[17rem]:px-2">
          <div className="flex" role="group" aria-label="扫光配色">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                title={option.name}
                aria-label={option.name}
                aria-pressed={option === color}
                className="grid h-8 w-7 place-items-center rounded-lg hover:bg-hover"
                onClick={() => setColor(option)}
              >
                <span
                  className="grid size-[1.1rem] place-items-center rounded-full text-white shadow-(--shadow-button)"
                  style={{ backgroundColor: option.swatch }}
                >
                  {option === color && <Check size={12} strokeWidth={3} />}
                </span>
              </button>
            ))}
          </div>
          {!reduced && (
            <>
              <span className="h-4 w-px bg-line" />
              <label className="flex h-8 items-center gap-2 text-muted" title="光带宽度">
                <UnfoldHorizontal size={15} className="hidden @min-[20rem]:block" />
                <input
                  type="range"
                  aria-label="光带宽度"
                  min={1}
                  max={8}
                  step={0.25}
                  value={spread}
                  onChange={(event) => setSpread(event.currentTarget.valueAsNumber)}
                  className="w-[clamp(3rem,20cqi,5rem)] cursor-pointer accent-accent-fill"
                />
              </label>
              <span className="h-4 w-px bg-line" />
              <button
                type="button"
                title="切换播放速度"
                aria-label={`播放速度 ${speeds[speed]} 倍`}
                onClick={() => setSpeed((previous) => (previous + 1) % speeds.length)}
                className="h-8 w-9 rounded-lg font-medium text-secondary tabular-nums hover:bg-hover hover:text-ink"
              >
                {speeds[speed]}×
              </button>
            </>
          )}
        </div>
        {!reduced && (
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
