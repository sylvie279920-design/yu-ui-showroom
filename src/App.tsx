import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import Sidebar from './components/shell/Sidebar'
import Header, { type Pattern, type Theme } from './components/shell/Header'
import Workspace from './components/shell/Workspace'
import { keyBindings } from './components/shell/shortcuts'
import { registry } from './registry'

const narrow = window.matchMedia('(width < 48rem)')

function currentItem() {
  return registry.find((item) => item.id === location.hash.slice(1)) ?? registry[0]
}

function initialPattern(): Pattern {
  try {
    const saved = localStorage.getItem('showroom-pattern')
    if (saved === 'grid' || saved === 'solid') return saved
  } catch {
    /* Storage is optional. */
  }
  return 'dots'
}

export default function App() {
  const [item, setItem] = useState(currentItem)
  const [theme, setTheme] = useState<Theme>(
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )
  const [pattern, setPattern] = useState(initialPattern)
  const [expanded, setExpanded] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(narrow.matches)
  const search = useRef<HTMLInputElement>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const shortcuts = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('showroom-theme', theme)
      localStorage.setItem('showroom-pattern', pattern)
    } catch {
      /* Private browsing can block storage. */
    }
  }, [theme, pattern])

  useEffect(() => {
    document.title = `${item.name} · UI Showroom`
  }, [item])

  useEffect(() => {
    const onHashChange = () => setItem(currentItem())
    const onResize = () => setMobile(narrow.matches)
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat) return
      if (document.querySelector('dialog[open]:not(#sidebar)')) return
      const editing =
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.matches('input, textarea, select'))
      const command = event.metaKey || event.ctrlKey
      if (editing && event.target !== search.current) return
      if ((command && event.key.toLowerCase() === 'k') || (!editing && !command && event.key === '/')) {
        event.preventDefault()
        setCollapsed(false)
        setExpanded(false)
        requestAnimationFrame(() => {
          drawer.current?.showModal()
          search.current?.focus()
          search.current?.select()
        })
      } else if (event.key === '?' && !editing) {
        shortcuts.current?.showModal()
      } else if (event.key === 'Escape' && !drawer.current?.open) {
        if (editing) search.current?.blur()
        else setExpanded(false)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('hashchange', onHashChange)
    narrow.addEventListener('change', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('hashchange', onHashChange)
      narrow.removeEventListener('change', onResize)
    }
  }, [])

  const sidebar = (
    <Sidebar
      searchRef={search}
      mobile={mobile}
      currentId={item.id}
      onSelect={() => drawer.current?.close()}
      onHelp={() => shortcuts.current?.showModal()}
    />
  )

  return (
    <div className={expanded ? 'flex h-dvh' : 'flex h-dvh min-h-135 sm:min-h-162'}>
      {mobile ? (
        <dialog
          ref={drawer}
          id="sidebar"
          aria-label="组件导航"
          className="m-0 h-dvh max-h-dvh w-[min(85vw,18rem)] rounded-none border-none"
          onClick={(event) => {
            if (event.target === event.currentTarget) drawer.current?.close()
          }}
        >
          {sidebar}
        </dialog>
      ) : (
        <aside
          id="sidebar"
          className="w-60 shrink-0 border-r border-edge xl:w-66"
          hidden={expanded || collapsed}
        >
          {sidebar}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {!expanded && (
          <Header
            item={item}
            mobile={mobile}
            theme={theme}
            pattern={pattern}
            onTheme={setTheme}
            onPattern={setPattern}
            sidebarOpen={!mobile && !collapsed}
            onSidebar={() => (mobile ? drawer.current?.showModal() : setCollapsed(!collapsed))}
          />
        )}
        <Workspace
          item={item}
          mobile={mobile}
          pattern={pattern}
          expanded={expanded}
          onExpand={() => setExpanded(!expanded)}
        />
      </div>

      <dialog
        ref={shortcuts}
        className="w-90 max-w-[90vw] p-6"
        aria-labelledby="shortcuts-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) shortcuts.current?.close()
        }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold" id="shortcuts-title">
            键盘快捷键
          </h2>
          <button className="icon-button" aria-label="关闭" onClick={() => shortcuts.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <dl className="space-y-4 text-secondary">
          {keyBindings.map(([label, keys]) => (
            <div className="flex items-center justify-between" key={label}>
              <dt>{label}</dt>
              <dd className="flex gap-1">
                {keys.map((key) => (
                  <kbd key={key}>{key}</kbd>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </dialog>
    </div>
  )
}
