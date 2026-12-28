import { useEffect, useState, type KeyboardEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import AnimatedBadge, { type BadgeStatus } from './index'

const examples: { status: BadgeStatus; label: string }[] = [
  { status: 'neutral', label: '等待中' },
  { status: 'info', label: '就绪' },
  { status: 'loading', label: '加载中' },
  { status: 'success', label: '已完成' },
  { status: 'warning', label: '待确认' },
  { status: 'danger', label: '失败' },
]

export default function AnimatedBadgeDemo() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(2)
  const [playing, setPlaying] = useState(!reduce)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % examples.length)
    }, 2100)
    return () => window.clearInterval(timer)
  }, [playing])

  function select(next: number) {
    setPlaying(false)
    setIndex(next)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowLeft: (index + examples.length - 1) % examples.length,
      ArrowRight: (index + 1) % examples.length,
      ArrowUp: (index + examples.length - 1) % examples.length,
      ArrowDown: (index + 1) % examples.length,
      Home: 0,
      End: examples.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(next)
    event.currentTarget.querySelectorAll('button')[next].focus()
  }

  return (
    <div className="flex max-w-full flex-col items-center gap-6">
      <AnimatedBadge {...examples[index]} size="lg" announce={!playing} />
      <div className="flex items-center gap-1">
        <div
          role="radiogroup"
          aria-label="徽章状态"
          className="flex items-center"
          onKeyDown={navigate}
          onFocus={() => setPlaying(false)}
        >
          {examples.map(({ status, label }, i) => (
            <button
              type="button"
              role="radio"
              key={status}
              aria-label={label}
              title={label}
              tabIndex={i === index ? 0 : -1}
              aria-checked={i === index}
              onClick={() => select(i)}
              className="inline-grid place-items-center rounded-full p-1 text-muted hover:text-ink aria-checked:text-ink"
            >
              <span className="grid size-5 place-items-center">
                <motion.span
                  initial={false}
                  animate={{
                    width: i === index ? '1.15rem' : '0.38rem',
                    opacity: i === index ? 1 : 0.65,
                  }}
                  transition={{ duration: reduce ? 0 : 0.22, ease: 'easeOut' }}
                  className="rounded-full bg-current py-[0.19rem]"
                />
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          title={playing ? '暂停轮播' : '开始轮播'}
          aria-label={playing ? '暂停轮播' : '开始轮播'}
          onClick={() => setPlaying((current) => !current)}
          className="inline-flex items-center justify-center rounded-full p-2 text-muted hover:bg-hover hover:text-ink"
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
      </div>
    </div>
  )
}
