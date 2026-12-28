import { ChevronRight, Grid3x3, Menu, Moon, PanelLeft, Square, Sun } from 'lucide-react'
import type { ShowcaseItem } from '../../registry'

function Dots() {
  return (
    <svg aria-hidden width="17" height="17" viewBox="0 0 18 18" fill="currentColor">
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={3 + (i % 3) * 6} cy={3 + Math.floor(i / 3) * 6} r="1.25" />
      ))}
    </svg>
  )
}

const patterns = [
  { id: 'solid', name: '纯色', Icon: Square },
  { id: 'grid', name: '网格', Icon: Grid3x3 },
  { id: 'dots', name: '点阵', Icon: Dots },
] as const

export type Pattern = (typeof patterns)[number]['id']
export type Theme = 'light' | 'dark'

interface HeaderProps {
  item: ShowcaseItem
  theme: Theme
  pattern: Pattern
  onTheme: (theme: Theme) => void
  onPattern: (pattern: Pattern) => void
  onSidebar: () => void
  sidebarOpen: boolean
  mobile: boolean
}

export default function Header({
  item,
  theme,
  pattern,
  onTheme,
  onPattern,
  onSidebar,
  sidebarOpen,
  mobile,
}: HeaderProps) {
  const themeLabel = theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'
  const sidebarLabel = sidebarOpen ? '收起侧边栏' : '打开侧边栏'
  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-2 border-b border-edge px-4 md:h-17 md:px-7 lg:px-9">
      <div className="flex min-w-0 items-center gap-3.5">
        <button
          className="icon-button -ml-1.5"
          aria-label={sidebarLabel}
          title={sidebarLabel}
          onClick={onSidebar}
          aria-expanded={mobile ? undefined : sidebarOpen}
          aria-haspopup={mobile ? 'dialog' : undefined}
          aria-controls="sidebar"
        >
          {mobile ? <Menu size={20} /> : <PanelLeft size={18} />}
        </button>
        <span className="hidden h-4 w-px bg-line md:block" />
        <div
          aria-label="当前位置"
          className="hidden min-w-0 items-center gap-2.5 text-[13px] text-muted md:flex"
        >
          <span className="hidden lg:contents">
            组件库
            <ChevronRight size={14} />
          </span>
          {item.category}
          <ChevronRight size={14} />
          <span className="truncate font-medium text-ink">{item.name}</span>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <img alt="" src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-6" />
          <span className="text-base font-semibold tracking-tight max-[400px]:hidden">UI Showroom</span>
        </div>
      </div>
      <div className="flex items-center gap-3.5 sm:gap-4">
        <span className="hidden text-[13px] text-muted sm:block">画布背景</span>
        <div
          className="flex gap-0.5 rounded-md border border-edge bg-control p-0.75"
          role="group"
          aria-label="画布背景"
        >
          {patterns.map(({ id, Icon, name }) => (
            <button
              key={id}
              className="grid h-7.5 w-8.5 place-items-center rounded-sm text-muted hover:text-ink aria-pressed:bg-selected aria-pressed:text-ink aria-pressed:shadow-(--shadow-button)"
              aria-pressed={pattern === id}
              title={name}
              aria-label={name}
              onClick={() => onPattern(id)}
            >
              <Icon size={16} aria-hidden />
            </button>
          ))}
        </div>
        <span className="h-5 w-px bg-line" />
        <button
          aria-label={themeLabel}
          title={themeLabel}
          className="icon-button -mr-1.5"
          onClick={() => onTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  )
}
