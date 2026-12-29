import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { useReducedMotion } from 'framer-motion'

type Anchor = RefObject<HTMLElement | null>
export type BeamMode = 'merge' | 'split' | 'one-way' | 'two-way'

interface BeamOptions {
  /** 单次流动时长（秒）。设为 0 时仅显示静态渐变。 */
  duration?: number
  /** 首次播放前的等待时间（秒），负值表示从动画中途开始。 */
  delay?: number
  /** 额外重复次数，默认为无限循环。设为 0 时只播放一次。 */
  repeat?: number
  repeatDelay?: number
  paused?: boolean
  reverse?: boolean
  /** 控制点偏移量（像素）。正值使横向连线向上弯曲，纵向连线向右弯曲。 */
  curvature?: number
  pathColor?: string
  pathOpacity?: number
  pathWidth?: number
  gradientStartColor?: string
  gradientStopColor?: string
  /** 渐隐光尾占连线的比例。 */
  beamLength?: number
  glow?: boolean
  style?: CSSProperties
  className?: string
}

export interface BeamPathProps extends BeamOptions {
  containerRef: Anchor
  fromRef: Anchor
  toRef: Anchor
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
}

export interface BeamDiagramProps extends BeamOptions {
  mode?: BeamMode
  nodeSize?: CSSProperties['fontSize']
  maxWidth?: CSSProperties['maxWidth']
  nodeIcon?: ReactNode
  hubIcon?: ReactNode
  label?: string
  outputColors?: readonly [string, string]
}

export type AnimatedBeamProps = BeamPathProps | BeamDiagramProps

function BeamPath({
  containerRef,
  fromRef,
  toRef,
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
  duration = 3,
  delay = 0,
  repeat = Infinity,
  repeatDelay = 0,
  reverse = false,
  paused = false,
  curvature = 0,
  pathColor = 'light-dark(#686179, #bbb8d4)',
  pathOpacity = 0.21,
  pathWidth = 2,
  gradientStartColor = '#ffac42',
  gradientStopColor = '#a052ff',
  beamLength = 0.38,
  glow = true,
  className,
  style,
}: BeamPathProps) {
  const id = useId()
  const svg = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()
  const [points, setPoints] = useState<number[] | null>(null)

  // 等父容器和两端节点的 ref 都挂载后再测量。
  useEffect(() => {
    const layer = svg.current
    const container = containerRef.current
    const from = fromRef.current
    const to = toRef.current
    if (!layer || !container || !from || !to) return

    const measure = () => {
      // 把视口坐标转换为 SVG 内部坐标，兼容带边框或缩放的容器。
      const matrix = layer.getScreenCTM()?.inverse()
      if (!matrix) return
      const next = [from, to].flatMap((element) => {
        const bounds = element.getBoundingClientRect()
        const point = new DOMPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)
        const { x, y } = point.matrixTransform(matrix)
        return [x, y]
      })
      if (next.every(Number.isFinite)) {
        setPoints((prev) => (prev && next.every((value, i) => value === prev[i]) ? prev : next))
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    for (const element of [container, from, to]) observer.observe(element)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [containerRef, fromRef, toRef])

  useLayoutEffect(() => {
    const layer = svg.current
    if (!layer || reduce) return
    if (paused) layer.pauseAnimations()
    else layer.unpauseAnimations()
  }, [paused, reduce])

  const [x0, y0, x1, y1] = points ?? [0, 0, 0, 0]
  const ax = x0 + startXOffset
  const ay = y0 + startYOffset
  const bx = x1 + endXOffset
  const by = y1 + endYOffset
  const vertical = Math.abs(by - ay) > Math.abs(bx - ax)
  const control = vertical ? `${ax + curvature} ${(ay + by) / 2}` : `${(ax + bx) / 2} ${ay - curvature}`
  const d = `M${ax} ${ay} Q${control} ${bx} ${by}`

  // 沿跨度较大的坐标轴平移渐变，纵向和横向连线都能按相同节奏播放。
  const dx = vertical ? 0 : (bx - ax) * (reverse ? -1 : 1)
  const dy = vertical ? (by - ay) * (reverse ? -1 : 1) : 0
  const x = reverse ? bx : ax
  const y = reverse ? by : ay
  const length = Math.max(0.01, beamLength)
  const travel = `${dx * (1 + length)} ${dy * (1 + length)}`
  const time = Math.max(duration, 0.01)
  const cycle = time + Math.max(0, repeatDelay)
  const still = reduce || duration <= 0
  const trail = still ? 1 : -length

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'visible',
        ...style,
      }}
      fill="none"
      strokeLinecap="round"
    >
      {points && (dx !== 0 || dy !== 0) && (
        <>
          <defs>
            <linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              x1={x}
              y1={y}
              x2={x + dx * trail}
              y2={y + dy * trail}
            >
              {!still && <stop stopColor={gradientStartColor} stopOpacity="0" />}
              <stop offset={still ? 0 : 0.035} stopColor={gradientStartColor} />
              <stop offset={still ? 1 : 0.44} stopColor={gradientStopColor} />
              {!still && (
                <>
                  <stop offset="1" stopColor={gradientStopColor} stopOpacity="0" />
                  <animateTransform
                    attributeName="gradientTransform"
                    type="translate"
                    values={repeatDelay > 0 ? `0 0;${travel};${travel}` : `0 0;${travel}`}
                    keyTimes={repeatDelay > 0 ? `0;${time / cycle};1` : '0;1'}
                    calcMode="spline"
                    keySplines={repeatDelay > 0 ? '0.36 0.06 0.56 1;0 0 1 1' : '0.36 0.06 0.56 1'}
                    begin={`${delay}s`}
                    dur={`${cycle}s`}
                    repeatCount={Number.isFinite(repeat) ? Math.max(0, repeat) + 1 : 'indefinite'}
                  />
                </>
              )}
            </linearGradient>
          </defs>
          <path d={d} stroke={pathColor} strokeOpacity={pathOpacity} strokeWidth={pathWidth} />
          <g stroke={`url(#${id})`}>
            {glow && (
              <path
                d={d}
                strokeWidth={pathWidth * 2.4}
                opacity={0.38}
                style={{ filter: `blur(${pathWidth * 1.65}px)` }}
              />
            )}
            <path d={d} strokeWidth={pathWidth} />
          </g>
        </>
      )}
    </svg>
  )
}

const node: CSSProperties = {
  position: 'relative',
  zIndex: 1,
  display: 'grid',
  placeItems: 'center',
  width: '1em',
  aspectRatio: '1',
  borderRadius: '50%',
  boxSizing: 'border-box',
  color: 'light-dark(#202027, #f8f8fc)',
  background: 'linear-gradient(light-dark(#fff, #2c2c34), light-dark(#fafafd, #19191f))',
  border: '1px solid light-dark(#dbdbe2, #44444f)',
  boxShadow:
    '0 0 0 0.09em light-dark(#2525350a, #c8c8ff0b), inset 0 1px 1px #ffffff18, 0 0.06em 0.14em #0001',
}
const hub: CSSProperties = {
  ...node,
  width: '1.4em',
  color: 'light-dark(white, #181820)',
  background: 'linear-gradient(light-dark(#313139, #fff), light-dark(#0d0d12, #e2e2ed))',
  borderColor: 'light-dark(#14141a, #fffffff0)',
  boxShadow:
    '0 0 0 0.1em light-dark(#18182516, #ffffff1a), 0 0.13em 0.36em #0d092224, 0 0 0.7em #8966ff25',
}

const labels = {
  merge: '三束光汇聚后输出',
  split: '光束经中心节点分流',
  'one-way': '单向光束',
  'two-way': '双向光束',
}

function BeamDiagram({
  mode = 'merge',
  label,
  nodeSize = 'clamp(2rem, 9.5cqi, 2.875rem)',
  maxWidth = '30rem',
  nodeIcon,
  hubIcon,
  outputColors = ['#39cbff', '#8756ff'],
  duration = 3,
  delay,
  pathWidth = 2,
  curvature,
  reverse = false,
  className,
  style,
  ...options
}: BeamDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const middle = useRef<HTMLDivElement>(null)
  const bottom = useRef<HTMLDivElement>(null)
  const center = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const branched = mode === 'merge' || mode === 'split'
  const backward = (mode === 'split') !== reverse
  const description = branched ? labels[backward ? 'split' : 'merge'] : labels[mode]
  const shared = { ...options, containerRef, duration, pathWidth, curvature }
  const branch = { ...shared, toRef: center, reverse: backward }
  // 循环时首帧就显示光束，指定延迟或播放次数时从头完整播放。
  const start = delay ?? (Number.isFinite(options.repeat) ? 0 : -duration * (branched ? 0.58 : 0.42))
  const first = start + duration * (backward ? 0.5 : 0)
  const cool = { gradientStartColor: outputColors[0], gradientStopColor: outputColors[1] }
  const mark = nodeIcon ?? (
    <span
      style={{ width: '0.25em', aspectRatio: '1', borderRadius: '50%', background: 'currentColor' }}
    />
  )
  const bend = curvature ?? 80

  return (
    <div
      role="img"
      aria-label={label ?? description}
      className={className}
      style={{ width: '100%', maxWidth, containerType: 'inline-size', ...style }}
    >
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: mode === 'split' ? 'row-reverse' : 'row',
          fontSize: nodeSize,
          minHeight: '4.6em',
          paddingInline: '0.18em',
          boxSizing: 'content-box',
        }}
      >
        <div style={{ display: 'grid', gap: '0.8em' }}>
          {branched && (
            <div ref={top} style={node}>
              {mark}
            </div>
          )}
          <div ref={middle} style={node}>
            {mark}
          </div>
          {branched && (
            <div ref={bottom} style={node}>
              {mark}
            </div>
          )}
        </div>
        {branched && (
          <div ref={center} style={hub}>
            {hubIcon ?? (
              <span
                style={{
                  width: '0.38em',
                  aspectRatio: '1',
                  background: 'currentColor',
                  transform: 'rotate(45deg)',
                  borderRadius: '0.06em',
                }}
              />
            )}
          </div>
        )}
        <div ref={end} style={node}>
          {mark}
        </div>
        {branched ? (
          <>
            <BeamPath {...branch} fromRef={top} delay={first} />
            <BeamPath {...branch} fromRef={middle} delay={first + duration * 0.1} />
            <BeamPath {...branch} fromRef={bottom} delay={first + duration * 0.2} />
            <BeamPath
              {...shared}
              {...cool}
              fromRef={center}
              toRef={end}
              reverse={backward}
              delay={start + duration * (backward ? 0 : 0.56)}
              pathWidth={pathWidth * 1.4}
            />
          </>
        ) : (
          <>
            <BeamPath
              {...shared}
              fromRef={middle}
              toRef={end}
              reverse={reverse}
              curvature={mode === 'two-way' ? bend : curvature}
              delay={start}
            />
            {mode === 'two-way' && (
              <BeamPath
                {...shared}
                {...cool}
                fromRef={middle}
                toRef={end}
                curvature={-bend}
                reverse={!reverse}
                delay={start + duration * 0.22}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

/**
 * 直接使用预设布局：<AnimatedBeam mode="two-way" />
 * 连接自定义节点：<AnimatedBeam containerRef={box} fromRef={a} toRef={b} />
 * 将连线放在 position: relative 的容器内，两端节点置于连线上方。
 */
export function AnimatedBeam(props: AnimatedBeamProps) {
  if ('fromRef' in props) return <BeamPath {...props} />
  return <BeamDiagram key={props.mode} {...props} />
}

export default AnimatedBeam
