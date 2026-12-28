import { lazy, Suspense, useState } from 'react'
import { CodeXml, Eye, Maximize, Minimize, RotateCcw, WrapText } from 'lucide-react'
import type { ShowcaseItem } from '../../registry'
import type { Pattern } from './Header'
import CopyButton from './CopyButton'
import PreviewBoundary from './PreviewBoundary'

const SourceCode = lazy(() => import('./SourceCode'))
const tabs = [
  { name: 'Preview', Icon: Eye },
  { name: 'Code', Icon: CodeXml },
] as const

interface WorkspaceProps {
  item: ShowcaseItem
  mobile: boolean
  pattern: Pattern
  expanded: boolean
  onExpand: () => void
}

export default function Workspace({ item, mobile, pattern, expanded, onExpand }: WorkspaceProps) {
  const [tab, setTab] = useState<'Preview' | 'Code'>('Preview')
  const [wrap, setWrap] = useState<boolean>()
  const wrapLines = wrap ?? mobile
  const [revision, setRevision] = useState(0)
  const { Component, id, name, notes, tags, source } = item
  const expandLabel = expanded ? '退出全屏' : '全屏查看'
  const isPreview = tab === 'Preview'
  const copyButton = <CopyButton key={id} source={source} />

  return (
    <main
      className={
        expanded
          ? 'flex min-h-0 flex-1'
          : 'flex min-h-0 flex-1 flex-col p-4 pt-6 sm:p-6 md:p-7 lg:p-9 xl:p-10'
      }
    >
      {expanded ? (
        <h1 className="sr-only">{name}</h1>
      ) : (
        <div className="mb-5 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:mb-7">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <h1 className="text-[clamp(1.25rem,6.35vw,1.65rem)] leading-tight font-semibold tracking-[-0.04em] wrap-anywhere sm:text-[2rem]">
              {name}
            </h1>
            <div className="hidden flex-wrap gap-2 sm:flex">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-edge bg-surface px-2 py-0.5 text-xs leading-4.5 text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          {copyButton}
          <p className="col-span-2 text-[13px] leading-relaxed text-pretty text-muted sm:text-sm">
            {notes}
          </p>
        </div>
      )}

      <section
        aria-label={name}
        className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface ${expanded ? '' : 'rounded-lg border border-line'}`}
      >
        <div className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-edge px-3 sm:h-14 sm:px-5">
          <div className="flex h-full gap-3 sm:gap-6" role="tablist" aria-label="查看方式">
            {tabs.map(({ name: label, Icon }) => (
              <button
                key={label}
                role="tab"
                aria-selected={tab === label}
                aria-controls="workspace-panel"
                tabIndex={tab === label ? 0 : -1}
                id={`tab-${label}`}
                onClick={() => setTab(label)}
                onKeyDown={(event) => {
                  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
                  event.preventDefault()
                  const next =
                    event.key === 'Home'
                      ? 'Preview'
                      : event.key === 'End'
                        ? 'Code'
                        : isPreview
                          ? 'Code'
                          : 'Preview'
                  setTab(next)
                  document.getElementById(`tab-${next}`)?.focus()
                }}
                className="relative flex items-center gap-2 px-1 text-[13px] font-medium text-muted after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-t-full hover:text-ink aria-selected:text-ink aria-selected:after:bg-accent-fill sm:text-sm"
              >
                <Icon size={16} className={expanded ? 'max-[460px]:hidden' : ''} />
                {label}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 items-center gap-1 sm:gap-2">
            {expanded && copyButton}
            {isPreview ? (
              <button
                className="icon-button group"
                aria-label="重置预览"
                title="重置预览"
                onClick={() => setRevision((value) => value + 1)}
              >
                <RotateCcw className="transition-transform group-active:-rotate-90" size={16} />
              </button>
            ) : (
              <>
                <span className="mr-2 hidden truncate font-mono text-xs text-muted sm:block">
                  {id}/index.tsx
                </span>
                <button
                  className="icon-button aria-pressed:bg-hover aria-pressed:text-ink"
                  aria-pressed={wrapLines}
                  aria-label="自动换行"
                  title="自动换行"
                  onClick={() => setWrap(!wrapLines)}
                >
                  <WrapText size={17} />
                </button>
              </>
            )}
            <button
              className="icon-button"
              aria-label={expandLabel}
              title={expandLabel}
              onClick={onExpand}
            >
              {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          </div>
        </div>

        <div
          key={`${id}-${tab}`}
          id="workspace-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          tabIndex={0}
          className={`min-h-0 flex-1 overflow-auto outline-offset-[-3px] ${isPreview ? 'preview-canvas flex' : 'bg-canvas'}`}
          data-pattern={pattern}
        >
          <Suspense
            fallback={
              <p role="status" className="m-auto p-6 text-muted">
                加载中…
              </p>
            }
          >
            {isPreview ? (
              <div
                key={revision}
                className="preview-enter m-auto flex w-full flex-none items-center justify-center px-5 py-6 sm:px-10"
              >
                <PreviewBoundary>
                  <Component />
                </PreviewBoundary>
              </div>
            ) : (
              <SourceCode source={source} wrap={wrapLines} />
            )}
          </Suspense>
        </div>
      </section>
    </main>
  )
}
