import { useId, useState, type CSSProperties, type PointerEvent } from 'react'
import { ArrowRight, Sparkles, Sun, Waves, type LucideIcon } from 'lucide-react'
import { motion, useMotionTemplate, useReducedMotion, useSpring } from 'framer-motion'

type Scene = { title: string; icon: LucideIcon; hue: number }

const scenes: Scene[] = [
  { title: 'Aurora Flow', icon: Sparkles, hue: 0 },
  { title: 'Tidal Drift', icon: Waves, hue: -78 },
  { title: 'Solar Flare', icon: Sun, hue: 133 },
]

export interface GlowCardProps {
  items?: readonly Scene[]
  width?: CSSProperties['width']
  aspectRatio?: number
  radius?: CSSProperties['borderRadius']
  nextLabel?: string
  arrowIcon?: LucideIcon
  className?: string
}

const cover: CSSProperties = {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  borderRadius: 'inherit',
}

// Each family of curves forms one translucent ribbon. The SVG scales with the card.
function Aurora() {
  const id = useId()
  const curves = [
    (t: number) =>
      `M-12 ${103 + 55 * t} C128 ${114 - 74 * t} 138 ${244 + 20 * t} 268 ${135 - 38 * t} S415 ${20 + 140 * t} 500 ${57 + 85 * t}`,
    (t: number) =>
      `M-12 ${94 + 44 * t} C114 ${199 - 17 * t} 175 ${189 - 94 * t} 297 ${121 + 17 * t} S399 ${204 - 164 * t} 500 ${72 + 28 * t}`,
  ]
  return (
    <svg
      aria-hidden
      viewBox="0 0 480 300"
      preserveAspectRatio="none"
      style={{ ...cover, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          {['#6652ff', '#a16bff', '#f4baff', '#cf76ff', '#7b64ff', '#76cfff'].map((stopColor, i) => (
            <stop key={stopColor} offset={i / 5} stopColor={stopColor} />
          ))}
        </linearGradient>
        <filter id={`${id}-soft`} x="-30%" y="-100%" width="160%" height="300%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      {Array.from({ length: 110 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 113.57) % 480}
          cy={(i * i * 11.317) % 230}
          r={i % 9 ? 0.65 : 1.2}
          fill="white"
          opacity={0.2 + (i % 7) * 0.08}
        />
      ))}
      <g fill="none" stroke={`url(#${id})`}>
        {curves.map((curve, i) => (
          <g key={i}>
            <path d={curve(0.27)} strokeWidth="19" opacity=".8" filter={`url(#${id}-soft)`} />
            {Array.from({ length: 32 }, (_, n) => (
              <path
                key={n}
                d={curve(n / 31)}
                strokeWidth={n === 0 ? 1.4 : 0.78}
                opacity={0.95 - n * 0.026}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  )
}

export default function GlowCard({
  items = scenes,
  width = '26rem',
  aspectRatio = 1.55,
  radius = '1.5rem',
  nextLabel = '下一张',
  arrowIcon: Arrow = ArrowRight,
  className,
}: GlowCardProps) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const x = useSpring(23, { stiffness: 280, damping: 30 })
  const y = useSpring(0, { stiffness: 280, damping: 30 })
  const glow = { '--spot': useMotionTemplate`${x}% ${y}%` }
  const current = index % (items.length || 1)
  const { title, icon: Icon, hue } = items[current] ?? scenes[0]

  function follow(event: PointerEvent<HTMLElement>) {
    if (reduced) return
    const box = event.currentTarget.getBoundingClientRect()
    x.set(((event.clientX - box.left) / box.width) * 100)
    y.set(((event.clientY - box.top) / box.height) * 100)
  }

  function reset() {
    x.set(23)
    y.set(0)
  }

  const glass: CSSProperties = {
    display: 'grid',
    placeItems: 'center',
    padding: '0.72em',
    border: '1px solid light-dark(#6441aa2b, #ffffff36)',
    background: 'light-dark(#ffffff80, #ffffff12)',
    color: 'inherit',
    boxShadow: 'inset 0 1px 2px #ffffff18',
    backdropFilter: 'blur(10px)',
  }

  return (
    <article
      className={className}
      onPointerMove={follow}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={{
        position: 'relative',
        isolation: 'isolate',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '3em',
        width,
        maxWidth: '100%',
        aspectRatio,
        borderRadius: radius,
        boxSizing: 'border-box',
        padding: 'clamp(1.25rem, 6%, 1.8rem)',
        fontFamily: 'inherit',
        fontSize: '1rem',
        color: 'light-dark(#221639, #fff)',
        boxShadow: '0 20px 60px -22px light-dark(#573da05c, #000e)',
      }}
    >
      <motion.div
        aria-hidden
        style={{
          ...cover,
          ...glow,
          zIndex: -1,
          filter: `hue-rotate(${hue}deg)`,
          transition: reduced ? 'none' : 'filter 550ms ease',
        }}
      >
        <div
          style={{
            ...cover,
            filter: 'blur(26px)',
            background:
              'radial-gradient(ellipse 55% 75% at var(--spot), #a068ffb5, transparent), #7844ff27',
          }}
        />
        <div
          style={{
            ...cover,
            overflow: 'hidden',
            backdropFilter: 'blur(18px) saturate(135%)',
            background:
              'radial-gradient(ellipse at 86% 28%, #324bcd40, transparent 56%), light-dark(#eeeaffda, #110e24dd)',
          }}
        >
          <Aurora />
          <div
            style={{
              ...cover,
              background:
                'radial-gradient(ellipse 60% 75% at var(--spot), #ccb0ff56, #965cff24 45%, transparent), linear-gradient(0deg, light-dark(#fcfaffac, #0b081ab3), transparent 40%)',
            }}
          />
        </div>
        <div
          style={{
            ...cover,
            padding: '1.4px',
            background:
              'radial-gradient(ellipse 43% 65% at var(--spot), white, #d6bdff 22%, #915bffab 52%, transparent 92%), linear-gradient(125deg, #aa82ff9e, #9498ff5e, #be90ffad)',
            mask: 'linear-gradient(white 0 0) content-box, linear-gradient(white 0 0)',
            maskComposite: 'exclude',
          }}
        />
      </motion.div>

      <span style={{ ...glass, alignSelf: 'flex-start', borderRadius: '0.9em' }}>
        <Icon size="1.5em" strokeWidth={1.6} aria-hidden />
      </span>
      <div
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1em' }}
      >
        <div aria-live="polite">
          <h2
            style={{
              margin: 0,
              fontSize: 'clamp(1.3em, 6.7vw, 1.75em)',
              fontWeight: 550,
              letterSpacing: '-0.035em',
              lineHeight: 1.2,
            }}
          >
            {title}
          </h2>
          {items.length > 1 && (
            <div aria-hidden style={{ display: 'flex', gap: '0.35em', marginTop: '0.85em' }}>
              {items.map((_, i) => (
                <span
                  key={i}
                  style={{
                    height: '0.28em',
                    width: i === current ? '1.3em' : '0.28em',
                    borderRadius: '1em',
                    background: 'currentColor',
                    opacity: i === current ? 0.9 : 0.35,
                    transition: reduced ? 'none' : 'width 300ms, opacity 300ms',
                  }}
                />
              ))}
            </div>
          )}
        </div>
        {items.length > 1 && (
          <motion.button
            type="button"
            aria-label={nextLabel}
            title={nextLabel}
            style={{ ...glass, cursor: 'pointer', borderRadius: '50%', fontSize: 'inherit' }}
            whileHover={reduced ? undefined : { x: 2 }}
            whileTap={reduced ? undefined : { scale: 0.92 }}
            onClick={() => setIndex((current + 1) % items.length)}
          >
            <Arrow size="1.25em" aria-hidden />
          </motion.button>
        )}
      </div>
    </article>
  )
}
