import { useLayoutEffect, useRef, type CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'

export interface TextShimmerProps {
  children?: string
  as?: 'span' | 'p' | 'strong' | 'em' | 'small' | 'div' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  /** 一次扫光所需的秒数。设为 0 显示静态文字。 */
  duration?: number
  /** 每个字符为光带半宽贡献的像素数。 */
  spread?: number
  paused?: boolean
  reverse?: boolean
  baseColor?: string
  highlightColor?: string
  size?: CSSProperties['fontSize']
  className?: string
  style?: CSSProperties & { '--base-color'?: string; '--base-gradient-color'?: string }
}

/** <TextShimmer duration={2} spread={3}>正在思考…</TextShimmer> */
export function TextShimmer({
  children = 'Text Shimmer',
  as: Tag = 'p',
  duration = 2,
  spread = 2,
  paused = false,
  reverse = false,
  baseColor = 'var(--base-color, light-dark(#81818c, #92929e))',
  highlightColor = 'var(--base-gradient-color, light-dark(#0a0a10, #ffffff))',
  size,
  className,
  style,
}: TextShimmerProps) {
  const element = useRef<HTMLElement | null>(null)
  const animation = useRef<Animation | null>(null)
  const reduced = useReducedMotion()
  const halfWidth = Array.from(children).length * spread
  const active = !reduced && duration > 0 && halfWidth > 0

  useLayoutEffect(() => {
    const node = element.current
    if (!active || !node?.animate) return
    const sweep = node.animate([{ backgroundPosition: '100% 50%' }, { backgroundPosition: '0% 50%' }], {
      duration: 1000,
      iterations: Infinity,
      easing: 'linear',
      direction: reverse ? 'reverse' : 'normal',
    })
    animation.current = sweep
    return () => {
      sweep.cancel()
      animation.current = null
    }
  }, [active, Tag, reverse])

  // 调速和暂停时保留当前进度，不让光带跳回起点。
  useLayoutEffect(() => {
    const sweep = animation.current
    if (!sweep) return
    sweep.playbackRate = 1 / duration
    if (paused) sweep.pause()
    else if (sweep.playState === 'paused') sweep.play()
  }, [active, Tag, reverse, duration, paused])

  // 给渐变两侧各留出半条光带，让循环的首尾都完整移出文字区域。
  const paint: CSSProperties = active
    ? {
        color: 'transparent',
        backgroundColor: baseColor,
        backgroundImage: `linear-gradient(90deg, transparent calc(50% - ${halfWidth}px), ${highlightColor} 50%, transparent calc(50% + ${halfWidth}px))`,
        backgroundSize: `calc(200% + ${2 * halfWidth}px) 100%`,
        backgroundRepeat: 'no-repeat',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
      }
    : { color: baseColor }

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        element.current = node
      }}
      className={className}
      style={{
        display: 'inline-block',
        maxWidth: '100%',
        margin: 0,
        overflowWrap: 'anywhere',
        whiteSpace: 'pre-wrap',
        fontSize: size,
        ...paint,
        ...style,
      }}
    >
      {children}
    </Tag>
  )
}

export default TextShimmer
