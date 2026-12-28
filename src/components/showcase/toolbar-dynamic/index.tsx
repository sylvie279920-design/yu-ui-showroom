import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'framer-motion'
import {
  Bell,
  Bookmark,
  Check,
  Circle,
  Heart,
  Info,
  LoaderCircle,
  Pin,
  TriangleAlert,
  X,
  type LucideIcon,
} from 'lucide-react'

/**
 * <ToolbarDynamic variant="badges" /> renders the status selector.
 * <AnimatedBadge status="success" /> renders just the indicator.
 * <ToolbarDynamic /> keeps the original particle actions.
 */
export type BadgeStatus = 'neutral' | 'info' | 'loading' | 'success' | 'warning' | 'danger'

export interface BadgeItem {
  status: BadgeStatus
  label?: string
  icon?: LucideIcon | null
  color?: string
}

interface ToolbarStyle {
  size?: CSSProperties['fontSize']
  iconSize?: string | number
  radius?: CSSProperties['borderRadius']
  className?: string
  style?: CSSProperties
}

export interface AnimatedBadgeProps extends ToolbarStyle, Partial<BadgeItem> {
  pulse?: boolean
}

const badges = {
  neutral: { label: '等待中', icon: Circle, color: 'light-dark(#5c5c6b, #b2b2be)' },
  info: { label: '就绪', icon: Info, color: 'light-dark(#36445b, #e1e3ed)' },
  loading: { label: '进行中', icon: LoaderCircle, color: 'light-dark(#24242b, #f8f8fc)' },
  success: { label: '已完成', icon: Check, color: 'light-dark(#006746, #62dbaf)' },
  warning: { label: '待确认', icon: TriangleAlert, color: 'light-dark(#864904, #ffc455)' },
  danger: { label: '失败', icon: X, color: 'light-dark(#bd263b, #ff7785)' },
}

const badgeItems: BadgeItem[] = (Object.keys(badges) as BadgeStatus[]).map((status) => ({ status }))

export function AnimatedBadge({
  status = 'neutral',
  label = badges[status].label,
  icon: Icon = badges[status].icon,
  color = badges[status].color,
  size = '0.95rem',
  radius = '99em',
  iconSize = '1.05em',
  pulse = status === 'loading',
  className,
  style,
}: AnimatedBadgeProps) {
  const reduce = useReducedMotion()
  const busy = status === 'loading' && !reduce
  return (
    <motion.span
      className={className}
      layout={reduce ? false : 'size'}
      transition={{ type: 'spring', visualDuration: 0.24, bounce: 0.08 }}
      style={{
        display: 'inline-flex',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        overflow: 'hidden',
        maxWidth: '100%',
        padding: '0.46em 0.9em',
        borderRadius: radius,
        fontSize: size,
        fontWeight: 520,
        lineHeight: 1.34,
        color,
        border: '1px solid color-mix(in srgb, currentColor 25%, transparent)',
        backgroundColor: 'color-mix(in srgb, currentColor 9%, light-dark(white, #15151a))',
        boxShadow: 'inset 0 1px 0 #ffffff08, 0 1px 2px #0000000a',
        transition: reduce ? 'none' : 'color 180ms, border-color 220ms, background-color 220ms',
        ...style,
      }}
    >
      {pulse && !reduce && (
        <motion.span
          aria-hidden
          style={{ position: 'absolute', inset: 0, backgroundColor: 'currentColor' }}
          animate={{ opacity: [0, 0.1, 0] }}
          transition={{ duration: 1.65, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={status + label}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.48em', minWidth: 0 }}
          initial={reduce ? false : { y: '85%', opacity: 0, filter: 'blur(0.16em)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0em)' }}
          exit={{ y: '-85%', opacity: 0, filter: 'blur(0.16em)' }}
          transition={{ duration: reduce ? 0 : 0.26, ease: [0.19, 0.87, 0.28, 1] }}
        >
          {Icon && (
            <motion.span
              aria-hidden
              style={{ display: 'flex', flexShrink: 0 }}
              initial={{ rotate: reduce || busy ? 0 : -40 }}
              animate={{ rotate: busy ? 360 : 0 }}
              transition={
                busy
                  ? { repeat: Infinity, duration: 0.95, ease: 'linear' }
                  : { duration: reduce ? 0 : 0.22 }
              }
            >
              <Icon size={iconSize} strokeWidth={1.85} />
            </motion.span>
          )}
          <span style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
            {label}
          </span>
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}

export interface BadgeToolbarProps extends ToolbarStyle {
  variant: 'badges'
  label?: string
  items?: readonly BadgeItem[]
  value?: BadgeStatus
  defaultValue?: BadgeStatus
  onValueChange?: (status: BadgeStatus) => void
  announce?: boolean
}

function BadgeToolbar({
  label = '切换状态',
  items = badgeItems,
  size = 'clamp(0.825rem, 4vw, 1rem)',
  iconSize,
  radius,
  value,
  defaultValue = 'loading',
  onValueChange,
  announce = true,
  className,
  style,
}: BadgeToolbarProps) {
  const [internal, setInternal] = useState(defaultValue)
  const selected = items.find((item) => item.status === (value ?? internal)) ?? items[0]
  const reduce = useReducedMotion()
  if (!selected) return null

  function choose(status: BadgeStatus) {
    if (value === undefined) setInternal(status)
    onValueChange?.(status)
  }

  const columns = Math.min(3, items.length)
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    const keys: Record<string, number> = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowUp: current - columns,
      ArrowDown: current + columns,
      Home: 0,
      End: items.length - 1,
    }
    if (keys[event.key] === undefined) return
    event.preventDefault()
    const next = (keys[event.key] + items.length) % items.length
    buttons[next].focus()
    choose(items[next].status)
  }

  return (
    <div
      className={className}
      style={{
        display: 'grid',
        maxWidth: '100%',
        justifyItems: 'center',
        gap: '2em',
        fontSize: size,
        ...style,
      }}
    >
      <div
        role="status"
        aria-live={announce ? 'polite' : 'off'}
        aria-atomic="true"
        style={{ display: 'flex', minWidth: 0 }}
      >
        <AnimatedBadge {...selected} size="1.06em" radius={radius} iconSize={iconSize} />
      </div>
      <div
        role="toolbar"
        aria-label={label}
        onKeyDown={navigate}
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          gap: '0.15em 0.65em',
          minWidth: 0,
        }}
      >
        {items.map((item) => {
          const active = item.status === selected.status
          return (
            <motion.button
              key={item.status}
              type="button"
              onClick={() => choose(item.status)}
              tabIndex={active ? 0 : -1}
              aria-pressed={active}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.95 }}
              style={{
                display: 'flex',
                background: 'none',
                border: 0,
                padding: '0.25em 0',
                margin: 0,
                borderRadius: radius ?? '99em',
                font: 'inherit',
                minWidth: 0,
                cursor: 'pointer',
                touchAction: 'manipulation',
              }}
            >
              <AnimatedBadge
                {...item}
                size="0.84em"
                radius={radius}
                iconSize={iconSize}
                pulse={false}
                style={{
                  width: '100%',
                  padding: '0.4em 0.78em',
                  outline: active
                    ? '1px solid color-mix(in srgb, currentColor 55%, transparent)'
                    : undefined,
                  outlineOffset: '0.14em',
                }}
              />
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export interface ToolbarAction {
  id: string
  label: string
  activeLabel?: string
  icon: LucideIcon
  color?: string
}

export interface ParticleOptions {
  count?: number
  /** Travel distance in em, relative to the toolbar size. */
  radius?: number
  /** Arc in degrees, centered above the icon. */
  spread?: number
  /** Burst duration in seconds. */
  duration?: number
}

export interface ParticleToolbarProps extends ToolbarStyle {
  variant?: 'particles'
  items?: readonly ToolbarAction[]
  label?: string
  particles?: ParticleOptions | false
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (ids: string[]) => void
}

const actions: ToolbarAction[] = [
  {
    id: 'like',
    label: '喜欢',
    activeLabel: '已喜欢',
    icon: Heart,
    color: 'light-dark(#e62e53, #ff6588)',
  },
  {
    id: 'save',
    label: '收藏',
    activeLabel: '已收藏',
    icon: Bookmark,
    color: 'light-dark(#326ce4, #72a8ff)',
  },
  { id: 'pin', label: '置顶', activeLabel: '已置顶', icon: Pin, color: 'light-dark(#c56402, #ffb451)' },
  {
    id: 'notify',
    label: '订阅',
    activeLabel: '已订阅',
    icon: Bell,
  },
]

export type ToolbarDynamicProps = BadgeToolbarProps | ParticleToolbarProps

export default function ToolbarDynamic(props: ToolbarDynamicProps) {
  return props.variant === 'badges' ? <BadgeToolbar {...props} /> : <ParticleToolbar {...props} />
}

function ParticleToolbar({
  items = actions,
  label = '快捷操作',
  size = 'clamp(0.85rem, 4.4vw, 1.0625rem)',
  iconSize = '1.28em',
  radius = '2em',
  particles = {},
  value,
  defaultValue = [],
  onValueChange,
  className,
  style,
}: ParticleToolbarProps) {
  const [internal, setInternal] = useState(defaultValue)
  const selected = value ?? internal
  const [current, setCurrent] = useState(selected[0])
  const expanded = items.find((item) => item.id === current) ?? items[0]
  const [hovered, setHovered] = useState<string>()
  const reduced = useReducedMotion()

  function toggle(id: string) {
    const next = selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]
    setCurrent(id)
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    const keys: Record<string, number> = {
      ArrowLeft: (index + items.length - 1) % items.length,
      ArrowRight: (index + 1) % items.length,
      Home: 0,
      End: items.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    setCurrent(items[next].id)
    buttons[next].focus()
  }

  if (!expanded) return null
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={className}
      onKeyDown={navigate}
      style={{
        display: 'inline-flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        boxSizing: 'border-box',
        maxWidth: '100%',
        padding: '0.42em',
        gap: '0.24em',
        fontSize: size,
        borderRadius: radius,
        border: '1px solid light-dark(#dedee5, #44444c)',
        background: 'linear-gradient(light-dark(#fff, #2b2b31), light-dark(#fcfcfe, #222227))',
        boxShadow:
          'inset 0 1px 0 #ffffff12, 0 2px 4px light-dark(#19192c0a, #0003), 0 12px 30px -8px light-dark(#19192c26, #0009)',
        ...style,
      }}
    >
      {items.map(({ id, label, activeLabel, icon: Icon, color = 'light-dark(#8750e2, #bd96ff)' }) => {
        const pressed = selected.includes(id)
        const open = expanded.id === id
        const highlight = open || hovered === id
        const text = pressed ? (activeLabel ?? label) : label
        return (
          <motion.button
            type="button"
            key={id}
            tabIndex={open ? 0 : -1}
            aria-label={label}
            aria-pressed={pressed}
            title={text}
            onClick={() => toggle(id)}
            onHoverStart={() => setHovered(id)}
            onHoverEnd={() => setHovered(undefined)}
            whileTap={reduced ? undefined : { scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 540, damping: 24 }}
            style={{
              appearance: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
              maxWidth: '100%',
              margin: 0,
              padding: '0.7em',
              border: 0,
              borderRadius: 'inherit',
              color: pressed || highlight ? color : 'light-dark(#53535f, #d0d0da)',
              backgroundColor: highlight
                ? `color-mix(in srgb, currentColor ${pressed ? 15 : 10}%, transparent)`
                : 'transparent',
              transition: reduced ? 'none' : 'background-color 180ms, color 160ms',
              font: 'inherit',
              lineHeight: 1.4,
              cursor: 'pointer',
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
            }}
          >
            <span aria-hidden style={{ position: 'relative', display: 'flex', flexShrink: 0 }}>
              <AnimatePresence initial={false}>
                <motion.span
                  key={String(pressed)}
                  style={{ display: 'flex' }}
                  initial={{ scale: reduced ? 1 : pressed ? 0.65 : 1.12 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 580, damping: 13, mass: 0.82 }}
                >
                  <Icon size={iconSize} strokeWidth={1.85} fill={pressed ? 'currentColor' : 'none'} />
                </motion.span>
              </AnimatePresence>
              {particles && !reduced && <ParticleBurst active={pressed} options={particles} />}
            </span>
            <ActionLabel open={open} text={text} reduced={!!reduced} />
          </motion.button>
        )
      })}
    </div>
  )
}

function ActionLabel({ open, text, reduced }: { open: boolean; text: string; reduced: boolean }) {
  const content = useRef<HTMLSpanElement>(null)
  const first = useRef(true)
  const width = useSpring(0, { visualDuration: 0.22, bounce: 0.08 })

  // Keep the measured element mounted while the incoming and outgoing text overlap.
  useLayoutEffect(() => {
    const node = content.current
    if (!node) return
    const update = () => {
      const target = open ? node.offsetWidth : 0
      if (first.current || reduced) width.jump(target)
      else width.set(target)
      first.current = false
    }
    update()
    if (!open) return
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [open, reduced, width])

  return (
    <motion.span aria-hidden style={{ width, overflow: 'hidden', position: 'relative', minWidth: 0 }}>
      <span
        ref={content}
        style={{
          display: 'block',
          position: 'relative',
          width: 'max-content',
          paddingInline: '0.52em 0.27em',
          fontSize: '0.89em',
          fontWeight: 560,
          color: 'color-mix(in srgb, currentColor 75%, light-dark(#131315, #fff))',
          whiteSpace: 'nowrap',
        }}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={text}
            style={{ display: 'block' }}
            initial={{ opacity: 0, y: '65%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-65%' }}
            transition={{ duration: reduced ? 0 : 0.19, ease: 'easeOut' }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.span>
  )
}

function ParticleBurst({ active, options }: { active: boolean; options: ParticleOptions }) {
  const { count = 9, radius = 3, spread = 144, duration = 0.72 } = options
  const [visible, setVisible] = useState(false)
  const previous = useRef(active)
  useLayoutEffect(() => {
    if (active !== previous.current) setVisible(active)
    previous.current = active
  }, [active])

  if (!visible || count < 1 || duration <= 0) return null
  return (
    <motion.span
      style={{ position: 'absolute', top: 0, left: '50%', pointerEvents: 'none' }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration, ease: 'easeIn' }}
      onAnimationComplete={() => setVisible(false)}
    >
      {Array.from({ length: count }, (_, i) => {
        const steps = spread === 360 ? count : count - 1
        const angle = count === 1 ? 0 : ((i / steps - 0.5) * spread * Math.PI) / 180
        const distance = radius * [0.8, 1, 0.68, 0.93, 1.08][i % 5]
        const dot = [0.24, 0.32, 0.21][i % 3]
        return (
          <motion.span
            key={i}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              width: `${dot}em`,
              aspectRatio: 1,
              margin: `${-dot / 2}em`,
              backgroundColor: 'currentColor',
            }}
            initial={{ x: '0em', y: '0em', scale: 0 }}
            animate={{
              x: `${Math.sin(angle) * distance}em`,
              y: `${-Math.cos(angle) * distance}em`,
              scale: [0, 1.18, 0],
            }}
            transition={{
              duration: duration * 0.8,
              delay: duration * (0.08 + (i % 3) * 0.05),
              ease: [0.18, 0.72, 0.28, 1],
            }}
          />
        )
      })}
    </motion.span>
  )
}
