import { useState, type CSSProperties, type PointerEvent } from 'react'
import { Magnet, type LucideIcon } from 'lucide-react'
import { motion, useReducedMotion, useSpring, type HTMLMotionProps } from 'framer-motion'

export interface MagneticButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  label?: string
  icon?: LucideIcon | null
  size?: CSSProperties['fontSize']
  strength?: number
}

const spring = { stiffness: 280, damping: 17, mass: 0.55 }

export default function MagneticButton({
  label = 'Hover me',
  icon: Icon = Magnet,
  size = '1.125rem',
  strength = 0.32,
  onClick,
  disabled,
  style,
  type = 'button',
  ...props
}: MagneticButtonProps) {
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  const [pulse, setPulse] = useState(0)
  const reduced = useReducedMotion()
  const active = !disabled && !reduced

  // Keep the hit area still so the moving button never feeds back into the measurement.
  function attract(event: PointerEvent<HTMLSpanElement>) {
    if (!active || event.pointerType === 'touch') return
    const box = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - box.left - box.width / 2) * strength)
    y.set((event.clientY - box.top - box.height / 2) * strength)
  }

  function release() {
    x.set(0)
    y.set(0)
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        padding: 'min(2em, 10%)',
        fontSize: size,
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
      onPointerMove={attract}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <motion.button
        type={type}
        disabled={disabled}
        style={{
          x: active ? x : 0,
          y: active ? y : 0,
          position: 'relative',
          display: 'inline-flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '0.6em',
          padding: '0.95em 1.8em',
          borderRadius: '99em',
          border: '1px solid #c9b9ff80',
          font: 'inherit',
          fontWeight: 550,
          letterSpacing: '-0.02em',
          lineHeight: 1.3,
          color: 'white',
          background: 'linear-gradient(175deg, #a685ff 0%, #8456fb 40%, #6330dc 100%)',
          boxShadow:
            'inset 0 2px 3px #ffffff57, inset 0 -3px 4px #4110b861, 0 0 0 5px #9065ff1c, 0 12px 32px -8px #723df797, 0 0 64px -10px light-dark(#835aff66, #8555ff9c)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          touchAction: 'manipulation',
          ...style,
        }}
        whileHover={active ? { scale: 1.055 } : undefined}
        whileTap={active ? { scale: 0.88 } : { opacity: 0.82 }}
        transition={{ type: 'spring', stiffness: 460, damping: 14, mass: 0.65 }}
        onClick={(event) => {
          if (active) setPulse((value) => value + 1)
          onClick?.(event)
        }}
        {...props}
      >
        {active && pulse > 0 && (
          <motion.span
            key={pulse}
            aria-hidden
            initial={{ scale: 1, opacity: 0.8 }}
            animate={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              border: '1px solid #a48aff',
              pointerEvents: 'none',
            }}
          />
        )}
        {Icon && <Icon aria-hidden size="1.25em" strokeWidth={2} />}
        {label}
      </motion.button>
    </span>
  )
}
