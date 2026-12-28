import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import {
  Check,
  Download,
  Heart,
  Palette,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Star,
  Zap,
  type LucideIcon,
} from 'lucide-react'

export interface ToolbarItem {
  id: string
  label: string
  icon: LucideIcon
  content: ReactNode
}

export interface ToolbarExpandableProps {
  items?: readonly ToolbarItem[]
  label?: string
  size?: CSSProperties['fontSize']
  iconSize?: string | number
  radius?: CSSProperties['borderRadius']
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (id: string | null) => void
  className?: string
  style?: CSSProperties
}

const spring = { type: 'spring', visualDuration: 0.23, bounce: 0.1 } as const
const ink = 'light-dark(#19191d, #fafafa)'
const muted = 'light-dark(#63636e, #b3b3bd)'
const tint = 'light-dark(#f1f1f4, #39393f)'
const edge = 'light-dark(#e2e2e7, #424248)'
const button: CSSProperties = {
  appearance: 'none',
  display: 'grid',
  placeItems: 'center',
  position: 'relative',
  font: 'inherit',
  border: 0,
  padding: 0,
  margin: 0,
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  touchAction: 'manipulation',
}

export default function ToolbarExpandable({ items, ...props }: ToolbarExpandableProps) {
  return items ? <ToolStrip items={items} {...props} /> : <IconTools {...props} />
}

function ToolStrip({
  items,
  label = '工具栏',
  size = '1rem',
  iconSize = '1.28em',
  radius = '1em',
  value,
  defaultValue = null,
  onValueChange,
  className,
  style,
}: ToolbarExpandableProps & { items: readonly ToolbarItem[] }) {
  const uid = useId()
  const root = useRef<HTMLDivElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [internal, setInternal] = useState(defaultValue)
  const [focused, setFocused] = useState<string>()
  const [below, setBelow] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const selected = value === undefined ? internal : value
  const active = items.find((item) => item.id === selected)
  const activeId = active?.id
  const tabStop = activeId ?? items.find((item) => item.id === focused)?.id ?? items[0]?.id
  const reduced = useReducedMotion()
  const height = useSpring(0, spring)
  const offset = useTransform(height, (h) => -h)

  function select(next: string | null) {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  // Measure the natural content, never the animated clipping window.
  useLayoutEffect(() => {
    const node = content.current
    if (!node) return
    const resize = () => {
      const box = root.current?.getBoundingClientRect()
      const next = activeId === undefined ? 0 : node.offsetHeight
      if (box && next) setBelow(box.top < next && window.innerHeight - box.bottom > box.top)
      if (reduced) height.jump(next)
      else height.set(next)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    return () => observer.disconnect()
  }, [activeId, height, reduced])

  useEffect(() => {
    if (!active) return
    function dismiss(event: Event) {
      const node = root.current
      if (!node || event.composedPath().includes(node)) return
      // WebKit can focus a focusable ancestor when pressing a button inside the panel.
      if (event.type === 'focusin' && event.target instanceof Node && event.target.contains(node)) return
      select(null)
    }
    function escape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
      event.preventDefault()
      controls.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus()
      select(null)
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  })

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = event.currentTarget.querySelectorAll('button')
    const index = Array.from(buttons).indexOf(event.target as HTMLButtonElement)
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % buttons.length,
      ArrowLeft: (index + buttons.length - 1) % buttons.length,
      Home: 0,
      End: buttons.length - 1,
    }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    buttons[next].focus()
    if (active && active.id !== items[next].id) select(items[next].id)
  }

  if (!items.length) return null

  return (
    <div
      ref={root}
      className={className}
      style={{
        position: 'relative',
        isolation: 'isolate',
        display: 'inline-flex',
        maxWidth: '100%',
        fontSize: size,
        color: ink,
        ...style,
      }}
    >
      <motion.div
        aria-hidden
        style={{
          position: 'absolute',
          insetInline: 0,
          top: below ? 0 : offset,
          bottom: below ? offset : 0,
          zIndex: -1,
          borderRadius: radius,
          border: `1px solid ${edge}`,
          background: 'light-dark(#fff, #202023)',
          boxShadow:
            'inset 0 1px 0 #ffffff0a, 0 2px 4px light-dark(#18181b08,#0002), 0 12px 32px -10px light-dark(#18181b20,#0009)',
        }}
      />

      <div
        role="toolbar"
        aria-label={label}
        ref={controls}
        onKeyDown={navigate}
        style={{
          display: 'flex',
          boxSizing: 'border-box',
          gap: '0.38em',
          padding: '0.5em',
          minWidth: 0,
        }}
      >
        {items.map(({ id, label: title, icon: Icon }) => {
          const open = active?.id === id
          return (
            <motion.button
              key={id}
              type="button"
              aria-label={title}
              title={title}
              aria-expanded={open}
              aria-controls={open ? uid : undefined}
              tabIndex={tabStop === id ? 0 : -1}
              onFocus={() => setFocused(id)}
              onClick={() => select(open ? null : id)}
              onHoverStart={() => setHovered(id)}
              onHoverEnd={() => setHovered(null)}
              whileTap={reduced ? undefined : { scale: 0.92 }}
              transition={spring}
              style={{
                ...button,
                minWidth: 0,
                width: '2.65em',
                height: '2.65em',
                borderRadius: '0.69em',
                color: open || hovered === id ? ink : muted,
                background: hovered === id && !open ? 'light-dark(#f7f7f9,#ffffff0d)' : 'transparent',
              }}
            >
              {open && (
                <motion.span
                  layoutId={reduced ? undefined : uid}
                  transition={spring}
                  style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', background: tint }}
                />
              )}
              <Icon size={iconSize} strokeWidth={1.75} aria-hidden style={{ position: 'relative' }} />
            </motion.button>
          )
        })}
      </div>

      <motion.div
        id={uid}
        role="region"
        aria-label={active?.label}
        inert={!active}
        style={{
          position: 'absolute',
          insetInline: 0,
          [below ? 'top' : 'bottom']: '100%',
          height,
          overflow: 'hidden',
        }}
      >
        <div ref={content} style={{ position: 'relative' }}>
          <AnimatePresence initial={false} mode="popLayout">
            {active && (
              <motion.div
                key={active.id}
                initial={reduced ? false : { opacity: 0, y: 5, filter: 'blur(3px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                transition={{ duration: reduced ? 0 : 0.16, ease: 'easeOut' }}
                style={{
                  padding: below ? '0.45em 1.06em 1.06em' : '1.06em 1.06em 0.45em',
                  overflowWrap: 'anywhere',
                }}
              >
                {active.content}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}

// A small, fully local example. Pass your own items to replace all four panels.
const glyphs = [
  { icon: Sparkles, name: '星光' },
  { icon: Heart, name: '爱心' },
  { icon: Zap, name: '闪电' },
  { icon: Star, name: '星星' },
]
const colors = ['#8055ED', '#2879EF', '#01977F', '#F27836', '#E44A82']

function IconTools(props: Omit<ToolbarExpandableProps, 'items'>) {
  const [glyph, setGlyph] = useState(glyphs[0])
  const [color, setColor] = useState(colors[0])
  const [roundness, setRoundness] = useState(26)
  const [scale, setScale] = useState(56)
  const art = useRef<SVGSVGElement>(null)
  const prefix = useId()

  function download() {
    if (!art.current) return
    const svg = art.current.cloneNode(true) as SVGSVGElement
    svg.removeAttribute('style')
    const file = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = 'icon.svg'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  function preview(id: string, title: string, value: string) {
    const gradient = `${prefix}-${id}`
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75em', marginBottom: '0.92em' }}>
        <svg
          ref={id === 'export' ? art : undefined}
          viewBox="0 0 100 100"
          aria-hidden
          style={{ width: '2.85em', flexShrink: 0, filter: 'drop-shadow(0 3px 4px #0001)' }}
        >
          <defs>
            <linearGradient id={gradient} x1="0" x2="0.35" y1="0" y2="1">
              <stop stopColor="white" stopOpacity=".33" />
              <stop offset="0.55" stopColor="white" stopOpacity="0" />
              <stop offset="1" stopOpacity=".13" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" rx={roundness} fill={color} />
          <rect width="100%" height="100%" rx={roundness} fill={`url(#${gradient})`} />
          <glyph.icon
            x={(100 - scale) / 2}
            y={(100 - scale) / 2}
            size={scale}
            color="white"
            strokeWidth={1.85}
          />
        </svg>
        <div style={{ lineHeight: 1.55 }}>
          <div style={{ fontSize: '0.75em', color: muted }}>{title}</div>
          <div style={{ fontSize: '0.91em', fontWeight: 550 }}>{value}</div>
        </div>
      </div>
    )
  }

  const spread: CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  }
  function slider(
    label: string,
    current: number,
    min: number,
    max: number,
    update: (v: number) => void,
  ) {
    return (
      <label style={{ display: 'block', marginTop: '0.6em', fontSize: '0.8em' }}>
        <span style={spread}>
          {label}
          <span aria-hidden style={{ color: muted }}>
            {current}%
          </span>
        </span>
        <input
          type="range"
          min={min}
          max={max}
          value={current}
          aria-valuetext={current + '%'}
          onChange={(event) => update(event.target.valueAsNumber)}
          style={{
            display: 'block',
            width: '100%',
            margin: '0.35em 0',
            accentColor: color,
            cursor: 'pointer',
          }}
        />
      </label>
    )
  }

  return (
    <ToolStrip
      {...props}
      items={[
        {
          id: 'shape',
          label: '图案',
          icon: Shapes,
          content: (
            <>
              {preview('shape', '图案', glyph.name)}
              <div style={spread}>
                {glyphs.map((item) => (
                  <button
                    type="button"
                    key={item.name}
                    title={item.name}
                    aria-label={item.name}
                    aria-pressed={glyph === item}
                    onClick={() => setGlyph(item)}
                    style={{
                      ...button,
                      width: '2.3em',
                      aspectRatio: 1,
                      borderRadius: '0.55em',
                      background: glyph === item ? tint : 'transparent',
                      color: glyph === item ? ink : muted,
                    }}
                  >
                    <item.icon size="1.16em" strokeWidth={1.75} aria-hidden />
                  </button>
                ))}
              </div>
            </>
          ),
        },
        {
          id: 'color',
          label: '配色',
          icon: Palette,
          content: (
            <>
              {preview('color', '图标颜色', color)}
              <div style={spread}>
                {colors.map((hex) => (
                  <button
                    type="button"
                    key={hex}
                    title={hex}
                    aria-label={hex}
                    aria-pressed={color === hex}
                    onClick={() => setColor(hex)}
                    style={{
                      ...button,
                      width: '1.85em',
                      aspectRatio: 1,
                      borderRadius: '50%',
                      background: hex,
                    }}
                  >
                    {color === hex && <Check size="1em" color="white" strokeWidth={2.6} aria-hidden />}
                  </button>
                ))}
              </div>
            </>
          ),
        },
        {
          id: 'adjust',
          label: '调整',
          icon: SlidersHorizontal,
          content: (
            <>
              {preview('adjust', '调整', '圆角与尺寸')}
              {slider('圆角', roundness, 0, 50, setRoundness)}
              {slider('图案大小', scale, 35, 75, setScale)}
            </>
          ),
        },
        {
          id: 'export',
          label: '导出',
          icon: Download,
          content: (
            <>
              {preview('export', '导出图标', 'icon.svg')}
              <button
                type="button"
                onClick={download}
                style={{
                  ...button,
                  width: '100%',
                  border: `1px solid ${edge}`,
                  padding: '0.55em',
                  fontSize: '0.86em',
                  lineHeight: 1.3,
                  borderRadius: '0.6em',
                  boxShadow: '0 1px 2px #0000000a',
                }}
              >
                下载 SVG
              </button>
            </>
          ),
        },
      ]}
    />
  )
}
