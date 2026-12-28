import { isValidElement, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion'
import { Check, Circle, Info, LoaderCircle, TriangleAlert, X, type LucideIcon } from 'lucide-react'

const states = {
  neutral: { label: '等待中', icon: Circle, color: 'light-dark(#5c5c6b, #b2b2be)' },
  info: { label: '就绪', icon: Info, color: 'light-dark(#36445b, #e1e3ed)' },
  loading: { label: '加载中', icon: LoaderCircle, color: 'light-dark(#24242b, #f8f8fc)' },
  success: { label: '已完成', icon: Check, color: 'light-dark(#006746, #62dbaf)' },
  warning: { label: '待确认', icon: TriangleAlert, color: 'light-dark(#864904, #ffc455)' },
  danger: { label: '失败', icon: X, color: 'light-dark(#bd263b, #ff7785)' },
}

export type BadgeStatus = keyof typeof states

export interface AnimatedBadgeProps {
  status?: BadgeStatus
  label?: string
  children?: ReactNode
  /** Change this key to roll custom JSX content without changing the status. */
  contentKey?: string | number
  icon?: LucideIcon | ReactElement | null
  showIcon?: boolean
  iconSize?: string | number
  size?: 'sm' | 'md' | 'lg' | CSSProperties['fontSize']
  radius?: CSSProperties['borderRadius']
  color?: string
  pulse?: boolean
  announce?: boolean
  className?: string
  style?: CSSProperties
}

// Only the incoming layer sets the badge size and participates in live announcements.
function Roll({ children, icon = false }: { children: ReactNode; icon?: boolean }) {
  const present = useIsPresent()
  const reduce = useReducedMotion()
  return (
    <motion.span
      aria-hidden={!present}
      initial={reduce ? false : { opacity: 0, y: '85%', filter: 'blur(0.13em)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0em)' }}
      exit={{ opacity: 0, y: '-85%', filter: 'blur(0.13em)' }}
      transition={{ duration: reduce ? 0 : 0.25, ease: [0.19, 0.87, 0.28, 1] }}
      style={{
        display: icon ? 'flex' : 'block',
        position: present ? 'relative' : 'absolute',
        insetBlockStart: 0,
        insetInlineStart: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {children}
    </motion.span>
  )
}

export function AnimatedBadge({
  status = 'neutral',
  label = states[status].label,
  children,
  contentKey,
  icon: Icon = states[status].icon,
  showIcon = true,
  iconSize = '1.1em',
  size = 'md',
  radius = '99em',
  color = states[status].color,
  pulse = status === 'loading',
  announce = true,
  className,
  style,
}: AnimatedBadgeProps) {
  const reduce = useReducedMotion()
  const text = children ?? label
  const key = contentKey ?? (typeof text === 'string' || typeof text === 'number' ? text : status)
  const fontSize =
    size === 'sm' ? '0.75rem' : size === 'md' ? '0.875rem' : size === 'lg' ? '1.125rem' : size
  const spinning = !reduce && status === 'loading' && Icon === LoaderCircle

  return (
    <motion.span
      role="status"
      aria-live={announce ? 'polite' : 'off'}
      aria-atomic="true"
      className={className}
      layout={reduce ? false : 'size'}
      transition={{ type: 'spring', visualDuration: 0.23, bounce: 0.06 }}
      style={{
        display: 'inline-flex',
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        verticalAlign: 'middle',
        boxSizing: 'border-box',
        maxWidth: '100%',
        minWidth: 0,
        overflow: 'hidden',
        gap: '0.48em',
        padding: size === 'sm' ? '0.32em 0.75em' : '0.45em 0.9em',
        borderRadius: radius,
        color,
        fontSize,
        lineHeight: 1.35,
        fontWeight: 520,
        whiteSpace: 'nowrap',
        backgroundColor: 'color-mix(in srgb, currentColor 9%, light-dark(white, #15151a))',
        border: '1px solid color-mix(in srgb, currentColor 25%, transparent)',
        boxShadow: 'inset 0 1px 0 #ffffff0a, 0 1px 2px #0000000a',
        transition: reduce ? 'none' : 'color 180ms, border-color 220ms, background-color 220ms',
        ...style,
      }}
    >
      {pulse && !reduce && (
        <motion.span
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: 'currentColor',
            pointerEvents: 'none',
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.11, 0] }}
          transition={{ duration: 1.65, ease: 'easeInOut', repeat: Infinity }}
        />
      )}
      {showIcon && Icon && (
        <span aria-hidden style={{ display: 'inline-flex', flexShrink: 0, position: 'relative' }}>
          <AnimatePresence>
            <Roll key={status} icon>
              <motion.span
                style={{ display: 'inline-flex' }}
                initial={{ rotate: reduce || spinning ? 0 : -35 }}
                animate={{ rotate: spinning ? 360 : 0 }}
                transition={
                  spinning
                    ? { duration: 0.92, ease: 'linear', repeat: Infinity }
                    : { duration: reduce ? 0 : 0.24 }
                }
              >
                {isValidElement(Icon) ? Icon : <Icon size={iconSize} strokeWidth={1.85} />}
              </motion.span>
            </Roll>
          </AnimatePresence>
        </span>
      )}
      <span style={{ display: 'block', position: 'relative', minWidth: 0 }}>
        <AnimatePresence>
          <Roll key={key}>{text}</Roll>
        </AnimatePresence>
      </span>
    </motion.span>
  )
}

export default AnimatedBadge
