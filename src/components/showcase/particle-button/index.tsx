import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from 'framer-motion'
import { Heart, type LucideIcon } from 'lucide-react'

export interface ParticleOptions {
  count?: number
  /** Distance and dot diameter in em, relative to the button's font size. */
  radius?: number
  size?: number
  /** Arc above the button in degrees, duration in seconds. */
  spread?: number
  duration?: number
}

export interface ParticleButtonProps extends Omit<
  HTMLMotionProps<'button'>,
  'children' | 'aria-pressed'
> {
  label?: string
  activeLabel?: string
  icon?: LucideIcon
  size?: CSSProperties['fontSize']
  iconSize?: string | number
  radius?: CSSProperties['borderRadius']
  accent?: string
  particles?: ParticleOptions | false
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export default function ParticleButton({
  label = '点赞',
  activeLabel = '已点赞',
  icon: Icon = Heart,
  size = '1rem',
  iconSize = '1.2em',
  radius = '0.75em',
  accent = 'light-dark(#ea304e, #ff536e)',
  particles = {},
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  disabled,
  type = 'button',
  style,
  ...props
}: ParticleButtonProps) {
  const [internal, setInternal] = useState(defaultPressed)
  const active = pressed ?? internal
  const reduce = useReducedMotion()
  const canBurst = particles !== false && !reduce
  const [burst, setBurst] = useState(false)
  const previous = useRef(active)
  const text = useRef<HTMLSpanElement>(null)
  const width = useSpring(0, { visualDuration: 0.21, bounce: 0 })

  // Only celebrate a confirmed change, including in controlled mode.
  useLayoutEffect(() => {
    setBurst(active && !previous.current && canBurst)
    previous.current = active
  }, [active, canBurst])

  // The text can change width independently of the button, e.g. after a font loads.
  useLayoutEffect(() => {
    const node = text.current
    if (!node) return
    width.jump(node.offsetWidth)
    const observer = new ResizeObserver(() => {
      if (reduce) width.jump(node.offsetWidth)
      else width.set(node.offsetWidth)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduce, width])

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      whileHover={disabled || reduce ? undefined : { y: -1 }}
      whileTap={disabled || reduce ? undefined : { scale: 0.95, y: 0 }}
      transition={{ type: 'spring', stiffness: 520, damping: 26 }}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || disabled) return
        if (pressed === undefined) setInternal(!active)
        onPressedChange?.(!active)
      }}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        maxWidth: '100%',
        overflow: 'visible',
        appearance: 'none',
        padding: '0.68em 1.02em',
        gap: '0.48em',
        borderRadius: radius,
        border: '1px solid light-dark(#dddde3, #46464e)',
        background: 'linear-gradient(light-dark(#fff, #2b2b30), light-dark(#fcfcfe, #232328))',
        boxShadow:
          'inset 0 1px 0 #ffffff12, 0 1px 2px light-dark(#17172609, #0003), 0 5px 14px -5px light-dark(#17172622, #0009)',
        color: 'light-dark(#1d1d23, #fafafa)',
        fontFamily: 'inherit',
        fontSize: size,
        fontWeight: 560,
        lineHeight: 1.35,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        touchAction: 'manipulation',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <motion.span
        aria-hidden
        style={{ display: 'flex', color: active ? accent : 'inherit' }}
        initial={false}
        animate={{ scale: reduce ? 1 : [1, active ? 1.32 : 0.84, 1] }}
        transition={{ duration: 0.4, times: [0, 0.38, 1], ease: ['easeOut', [0.24, 1.54, 0.42, 1]] }}
      >
        <Icon
          size={iconSize}
          strokeWidth={2}
          fill={active ? 'currentColor' : 'transparent'}
          style={{ transition: reduce ? 'none' : 'fill 150ms ease-out, color 150ms ease-out' }}
        />
      </motion.span>
      <motion.span aria-hidden style={{ width, position: 'relative', minWidth: 0, overflow: 'hidden' }}>
        <span ref={text} style={{ display: 'block', width: 'max-content', whiteSpace: 'nowrap' }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={active ? activeLabel : label}
              style={{ display: 'block' }}
              initial={{ opacity: 0, y: '45%', filter: 'blur(0.13em)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0em)' }}
              exit={{ opacity: 0, y: '-45%', filter: 'blur(0.13em)' }}
              transition={{ duration: reduce ? 0 : 0.21, ease: [0.2, 0.92, 0.32, 1] }}
            >
              {active ? activeLabel : label}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.span>
      {burst && canBurst && <Burst {...particles} color={accent} onFinish={() => setBurst(false)} />}
    </motion.button>
  )
}

function Burst({
  color,
  onFinish,
  count = 8,
  radius = 2.45,
  size = 0.29,
  spread = 148,
  duration = 0.76,
}: ParticleOptions & { color: string; onFinish: () => void }) {
  const total = Math.floor(count)
  if (!Number.isFinite(total) || total < 1 || duration <= 0) return null
  const steps = spread === 360 ? total : total - 1
  return (
    <motion.span
      aria-hidden
      style={{ position: 'absolute', top: '5%', left: '50%', color, pointerEvents: 'none' }}
      initial={{ opacity: 1 }}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration, times: [0, 0.42, 1] }}
      onAnimationComplete={onFinish}
    >
      {Array.from({ length: total }, (_, index) => {
        const angle = total === 1 ? 0 : ((index / steps - 0.5) * spread * Math.PI) / 180
        const distance = radius * [0.8, 1.09, 0.72, 0.96][index % 4]
        const diameter = size * [1, 0.72, 0.85][index % 3]
        return (
          <motion.span
            key={index}
            style={{
              position: 'absolute',
              width: `${diameter}em`,
              aspectRatio: 1,
              margin: `${-diameter / 2}em`,
              backgroundColor: 'currentColor',
              borderRadius: '50%',
            }}
            initial={{ x: '0em', y: '0em', scale: 0 }}
            animate={{
              x: `${Math.sin(angle) * distance}em`,
              y: `${-Math.cos(angle) * distance}em`,
              scale: [0, 1.1, 0],
            }}
            transition={{
              duration: duration * 0.82,
              delay: duration * (0.04 + (index % 3) * 0.05),
              ease: [0.18, 0.76, 0.28, 1],
            }}
          />
        )
      })}
    </motion.span>
  )
}
