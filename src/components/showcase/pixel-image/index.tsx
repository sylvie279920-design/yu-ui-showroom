import { useId, useLayoutEffect, useRef, type CSSProperties, type ImgHTMLAttributes } from 'react'
import { useReducedMotion } from 'framer-motion'

export type PixelGrid = `${number}x${number}`

export interface PixelImageProps {
  src?: string
  alt?: string
  /** 列数 × 行数，例如 6x4。每边支持 1 至 48 格，customGrid 优先于 grid。 */
  grid?: PixelGrid
  customGrid?: { rows: number; cols: number }
  grayscaleAnimation?: boolean
  /** 时间单位均为毫秒。 */
  pixelFadeInDuration?: number
  maxAnimationDelay?: number
  colorRevealDelay?: number
  colorRevealDuration?: number
  /** 修改此值即可重新打乱方格并播放，无需重新下载图片。 */
  replayKey?: string | number
  width?: CSSProperties['width']
  aspectRatio?: CSSProperties['aspectRatio']
  radius?: CSSProperties['borderRadius']
  objectFit?: CSSProperties['objectFit']
  objectPosition?: CSSProperties['objectPosition']
  loading?: ImgHTMLAttributes<HTMLImageElement>['loading']
  onError?: ImgHTMLAttributes<HTMLImageElement>['onError']
  className?: string
  style?: CSSProperties
}

// 内置一张轻量插画，复制到其他项目时可以直接预览，也可以用 src 换成自己的图片。
const landscape =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#8082de"/><stop offset=".44" stop-color="#ffad8b"/>
      <stop offset=".6" stop-color="#ffdb9c"/><stop offset="1" stop-color="#cc6a88"/>
    </linearGradient>
    <path fill="url(#sky)" d="M0 0h400v400H0z"/>
    <circle fill="#fff3c7" cx="250" cy="158" r="52"/>
    <path fill="#ba688b" d="M0 182 67 126 186 199 253 188 343 162 400 180V233H0Z"/>
    <path fill="#664b90" d="M0 135 50 177 144 202 220 235H0ZM400 140 343 183 264 232H400Z"/>
    <path stroke="#ffe0a2" stroke-width="6" stroke-linecap="round" d="M215 246h64m-50 13h78m-111 17h82m-46 17h50m-72 20h43"/>
    <path fill="#2f275e" d="M0 209 121 248 90 273 195 320 400 250V400H0Z"/>
    <path fill="#171838" d="M0 308 142 347 340 297 400 241V400H0Z"/>
  </svg>`)

function gridSize(value: number, fallback: number) {
  return Number.isFinite(value) ? Math.min(48, Math.max(1, Math.round(value))) : fallback
}

/** <PixelImage src="/photo.jpg" alt="沿河的彩色房屋" grid="8x8" /> */
export function PixelImage({
  src = landscape,
  alt = src === landscape ? '落日下的山谷和湖面' : '',
  grid = '6x4',
  customGrid,
  grayscaleAnimation = true,
  pixelFadeInDuration = 1000,
  maxAnimationDelay = 1200,
  colorRevealDelay = 1300,
  colorRevealDuration = 1000,
  replayKey,
  width = '24rem',
  aspectRatio = '1',
  radius = '10%',
  objectFit = 'cover',
  objectPosition = 'center',
  loading,
  onError,
  className,
  style,
}: PixelImageProps) {
  const maskId = useId()
  const maskRef = useRef<SVGMaskElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const reduced = useReducedMotion()
  const [columns, lines] = grid.split('x').map(Number)
  const cols = gridSize(customGrid?.cols ?? columns, 6)
  const rows = gridSize(customGrid?.rows ?? lines, 4)

  useLayoutEffect(() => {
    const image = imageRef.current
    const mask = maskRef.current
    if (!image || !mask || reduced || !image.animate) return

    const animations: Animation[] = []
    const reveal = () => {
      if (!image.naturalWidth) return
      // 只遮罩一张原图。均匀分配延迟再打乱顺序，第一格立即出现。
      const tiles = Array.from(mask.children)
      for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const tile = tiles[i]
        tiles[i] = tiles[j]
        tiles[j] = tile
      }

      image.style.maskImage = `url("#${maskId}")`
      tiles.forEach((tile, index) => {
        const animation = tile.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: Math.max(0, pixelFadeInDuration),
          delay: (Math.max(0, maxAnimationDelay) * index) / Math.max(1, tiles.length - 1),
          easing: 'cubic-bezier(0, 0, 0.2, 1)',
          fill: 'backwards',
        })
        if (index === tiles.length - 1) {
          animation.onfinish = () => image.style.removeProperty('mask-image')
        }
        animations.push(animation)
      })
      if (grayscaleAnimation) {
        animations.push(
          image.animate([{ filter: 'grayscale(1)' }, { filter: 'grayscale(0)' }], {
            delay: Math.max(0, colorRevealDelay),
            duration: Math.max(0, colorRevealDuration),
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'backwards',
          }),
        )
      }
    }

    if (image.complete) reveal()
    else image.addEventListener('load', reveal, { once: true })
    return () => {
      image.removeEventListener('load', reveal)
      image.style.removeProperty('mask-image')
      for (const animation of animations) {
        animation.onfinish = null
        animation.cancel()
      }
    }
  }, [
    src,
    cols,
    rows,
    maskId,
    reduced,
    grayscaleAnimation,
    pixelFadeInDuration,
    maxAnimationDelay,
    colorRevealDelay,
    colorRevealDuration,
    replayKey,
  ])

  return (
    <span
      className={className}
      style={{
        display: 'block',
        position: 'relative',
        overflow: 'hidden',
        minWidth: 0,
        width,
        maxWidth: '100%',
        aspectRatio,
        borderRadius: radius,
        ...style,
      }}
    >
      {!reduced && (
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <defs>
            <mask
              id={maskId}
              ref={maskRef}
              x="0"
              y="0"
              width="1"
              height="1"
              maskUnits="objectBoundingBox"
              maskContentUnits="objectBoundingBox"
              fill="white"
              shapeRendering="crispEdges"
            >
              {Array.from({ length: rows * cols }, (_, index) => (
                <rect
                  key={index}
                  x={(index % cols) / cols}
                  y={Math.floor(index / cols) / rows}
                  width={1 / cols}
                  height={1 / rows}
                />
              ))}
            </mask>
          </defs>
        </svg>
      )}
      <img
        key={src}
        ref={imageRef}
        src={src}
        alt={alt}
        loading={loading}
        onError={onError}
        style={{ display: 'block', width: '100%', height: '100%', objectFit, objectPosition }}
      />
    </span>
  )
}

export default PixelImage
