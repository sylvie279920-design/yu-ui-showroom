import { useEffect, useRef, useState } from 'react'
import { Contrast, ImagePlus, RotateCcw, Undo2 } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import PixelImage, { type PixelGrid } from './index'
import canal from './canal.webp'

const grids = ['6x4', '8x8', '12x8'] as const
const iconButton =
  'grid h-8 w-7 shrink-0 place-items-center rounded-lg text-muted hover:bg-hover hover:text-ink aria-pressed:bg-selected aria-pressed:text-ink @min-[18rem]:w-8'

export default function PixelImageDemo() {
  const [grid, setGrid] = useState<PixelGrid>('6x4')
  const [grayscale, setGrayscale] = useState(true)
  const [replay, setReplay] = useState(0)
  const [localImage, setLocalImage] = useState<string>()
  const [failed, setFailed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (localImage) return () => URL.revokeObjectURL(localImage)
  }, [localImage])

  return (
    <div className="@container flex w-full min-w-0 flex-col items-center gap-5">
      <PixelImage
        src={localImage ?? canal}
        alt={localImage ? '本地选择的预览图片' : '运河边的彩色房屋和一艘蓝绿色木船'}
        grid={grid}
        width="clamp(11.5rem, 100dvh - 26rem, 24rem)"
        replayKey={replay}
        grayscaleAnimation={grayscale}
        onError={() => {
          setFailed(true)
          setLocalImage(undefined)
        }}
      />
      <div className="flex items-center justify-center gap-1.5 text-xs @min-[18rem]:gap-2">
        <div className="flex items-center rounded-xl border border-edge bg-surface p-1 shadow-sm">
          {!reduced && (
            <>
              <div role="group" aria-label="方格密度" className="flex items-center gap-0.5">
                {grids.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={grid === value}
                    onClick={() => setGrid(value)}
                    className="rounded-lg px-[min(1.7cqi,0.65rem)] py-2 font-medium text-muted tabular-nums hover:text-ink aria-pressed:bg-selected aria-pressed:text-ink aria-pressed:shadow-(--shadow-button)"
                  >
                    {value.replace('x', '×')}
                  </button>
                ))}
              </div>
              <span className="mx-1 h-4 w-px bg-line @min-[18rem]:mx-1.5" />
              <button
                type="button"
                aria-label="灰度转彩色"
                aria-pressed={grayscale}
                title="灰度转彩色"
                className={iconButton}
                onClick={() => setGrayscale((value) => !value)}
              >
                <Contrast size={16} />
              </button>
            </>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            aria-label="选择本地图片"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return
              setFailed(false)
              setLocalImage(URL.createObjectURL(file))
              event.target.value = ''
            }}
          />
          <button
            type="button"
            className={iconButton}
            title="换成本地图片"
            aria-label="换成本地图片"
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus size={16} />
          </button>
          {localImage && (
            <button
              type="button"
              className={iconButton}
              title="恢复示例图"
              aria-label="恢复示例图"
              onClick={() => setLocalImage(undefined)}
            >
              <Undo2 size={16} />
            </button>
          )}
        </div>
        {!reduced && (
          <button
            type="button"
            title="重播"
            aria-label="重播"
            onClick={() => setReplay((value) => value + 1)}
            className="group flex size-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-edge bg-surface text-secondary shadow-sm hover:bg-hover hover:text-ink @min-[21rem]:w-auto @min-[21rem]:px-3"
          >
            <RotateCcw size={15} className="transition-transform group-active:-rotate-90" />
            <span className="hidden @min-[21rem]:inline">重播</span>
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="text-xs text-muted">
          无法读取这张图片，请换一张试试。
        </p>
      )}
    </div>
  )
}
