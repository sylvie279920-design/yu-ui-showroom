import { useState, type Ref } from 'react'
import { Box, ChevronDown, Keyboard, Search, SearchX, X } from 'lucide-react'
import { searchKey } from './shortcuts'
import { registry } from '../../registry'

interface SidebarProps {
  currentId: string
  searchRef: Ref<HTMLInputElement>
  onSelect: () => void
  onHelp: () => void
  mobile: boolean
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s_-]/g, '')
}

export default function Sidebar({ currentId, searchRef, onSelect, onHelp, mobile }: SidebarProps) {
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<string[]>([])
  const keyword = normalize(query)
  const results = registry.filter((item) =>
    [item.id, item.name, item.category, ...item.tags, item.notes, ...(item.aliases ?? [])].some(
      (value) => normalize(value).includes(keyword),
    ),
  )
  const groups = Object.groupBy(results, (item) => item.category)

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex h-17 shrink-0 items-center gap-2.5 px-6">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="31" height="31" />
        <span className="text-[1.18rem] font-semibold tracking-[-0.035em]">UI Showroom</span>
        {mobile && (
          <button className="icon-button ml-auto" aria-label="关闭侧边栏" onClick={onSelect}>
            <X size={18} />
          </button>
        )}
      </div>
      <div className="mx-4 mt-4 flex h-10 shrink-0 items-center gap-2.5 rounded-md border border-line bg-page px-3 text-muted focus-within:border-accent-fill focus-within:ring-2 focus-within:ring-accent/15">
        <Search size={16} aria-hidden />
        <input
          ref={searchRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return
            if (event.key === 'Escape' && query) {
              event.preventDefault()
              setQuery('')
            } else if (event.key === 'Enter' && results.length) {
              window.location.hash = results[0].id
              onSelect()
            }
          }}
          className="w-full min-w-0 flex-1 text-[13px] text-ink outline-none placeholder:text-muted"
          type="text"
          inputMode="search"
          aria-label="搜索组件"
          placeholder="搜索组件..."
        />
        {query ? (
          <button
            className="grid size-6 place-items-center rounded-sm hover:text-ink"
            aria-label="清空搜索"
            onClick={() => setQuery('')}
          >
            <X size={15} />
          </button>
        ) : (
          !mobile && <kbd aria-hidden>{searchKey}</kbd>
        )}
      </div>

      <nav className="min-h-0 flex-1 space-y-6 overflow-auto px-4 py-7" aria-label="组件列表">
        {Object.entries(groups).map(([category, items]) => {
          const open = !!keyword || !collapsed.includes(category)
          return (
            <section key={category}>
              <button
                className="mb-2 flex w-full items-center justify-between px-3 py-1 text-xs font-medium text-muted enabled:hover:text-ink"
                aria-expanded={open}
                disabled={!!keyword}
                onClick={() =>
                  setCollapsed(
                    open ? [...collapsed, category] : collapsed.filter((name) => name !== category),
                  )
                }
              >
                {category}
                {!keyword && <ChevronDown size={14} className={open ? '' : '-rotate-90'} />}
              </button>
              {open &&
                items?.map(({ id, name, Icon = Box }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    aria-current={currentId === id ? 'page' : undefined}
                    onClick={onSelect}
                    className="mb-1 flex min-h-10 items-center gap-3 rounded-md px-3 py-2 font-medium tracking-[-0.01em] text-secondary hover:bg-hover hover:text-ink aria-[current=page]:bg-accent-soft aria-[current=page]:text-accent"
                  >
                    <Icon size={17} aria-hidden />
                    {name}
                    {currentId === id && (
                      <span className="ml-auto size-1.5 rounded-full bg-accent-fill" />
                    )}
                  </a>
                ))}
            </section>
          )
        })}
        {!results.length && (
          <div className="flex flex-col items-center gap-3 pt-6 text-[13px] text-muted" role="status">
            <SearchX size={22} />
            未找到匹配的组件
            <button className="text-accent hover:underline" onClick={() => setQuery('')}>
              清空搜索
            </button>
          </div>
        )}
      </nav>

      <div className="mx-4 border-t border-edge py-4">
        <button
          className="flex h-10 w-full items-center gap-2.5 rounded-md px-3 text-[13px] text-muted hover:bg-hover hover:text-ink"
          onClick={onHelp}
        >
          <Keyboard size={17} /> 快捷键
          <kbd className="ml-auto" aria-hidden>
            ?
          </kbd>
        </button>
      </div>
    </div>
  )
}
