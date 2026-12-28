// React + Tailwind CSS 4, lucide-react and recharts. The optional Chinese serif
// webfont can be supplied by importing @fontsource/noto-serif-sc/500.css.
import {
  createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState,
  type CSSProperties, type FormEvent, type ReactNode,
} from 'react'
import {
  BookOpen, CalendarDays, CheckCircle2, ChevronDown, ChevronLeft,
  ChevronRight, Circle, Ellipsis, Heart, HeartPulse, ImagePlus, Images, Mars,
  Moon, Pencil, Plus, Search, Sun, Trash2, UserRound, Venus, X, type LucideIcon,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Profile = {
  name: string
  breed: string
  sex: '公' | '母' | '未知'
  birthday: string
  arrival: string
  photo: string
}
type Entry = { id: string; date: string; text: string; photo: string; tags: string[]; liked: boolean }
type Milestone = { id: string; date: string; title: string; note: string; photo: string }
type Weight = { id: string; date: string; kg: number }
type Memo = { id: string; date: string; title: string; note: string; done: boolean }
type Journal = {
  profile: Profile
  entries: Entry[]
  milestones: Milestone[]
  weights: Weight[]
  memos: Memo[]
  theme?: 'light' | 'dark'
}

type Editor =
  | { kind: 'profile'; item: Profile }
  | { kind: 'entries'; item?: Entry }
  | { kind: 'milestones'; item?: Milestone }
  | { kind: 'weights'; item?: Weight }
  | { kind: 'memos'; item?: Memo }

type Page = 'timeline' | 'health' | 'milestones' | 'profile'
type Tab = { label: string; icon: LucideIcon }
const tabs: Record<Page, Tab> = {
  timeline: { label: '时光轴', icon: BookOpen },
  health: { label: '健康记录', icon: HeartPulse },
  milestones: { label: '里程碑', icon: Images },
  profile: { label: '我的档案', icon: UserRound },
}

export interface MimiJiProps {
  title?: string
  subtitle?: string
  maxWidth?: CSSProperties['maxWidth']
  height?: CSSProperties['height']
  navigation?: Partial<Record<Page, Tab>>
  tags?: string[]
  storageKey?: string
  /** Follow the host's color-scheme instead of the standalone preference. */
  inheritTheme?: boolean
  /** Folder URL (trailing slash) or bundled image URLs keyed by filename. */
  photoBase?: string | Record<string, string>
  initialData?: Journal
}

const defaultTags = ['日常', '睡姿', '干饭', '卖萌', '拆家', '第一次']
const defaultPhotos = 'https://sylvie279920-design.github.io/yu-ui-showroom/mimi-ji/'
const PhotoBase = createContext<NonNullable<MimiJiProps['photoBase']>>(defaultPhotos)

function usePhoto(file: string) {
  const base = useContext(PhotoBase)
  if (!file || file.includes(':')) return file
  return typeof base === 'string' ? base + file : base[file] ?? file
}

const two = (n: number) => String(n).padStart(2, '0')
const localDate = (d = new Date()) => [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('-')
const localMinute = (d = new Date()) => localDate(d) + 'T' + two(d.getHours()) + ':' + two(d.getMinutes())
const newest = (a: { date: string }, b: { date: string }) => b.date.localeCompare(a.date)
const dayMs = 86400000

function seedData(): Journal {
  const now = new Date()
  const day = (offset: number) => localDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset))
  const arrival = day(-186)
  return {
    profile: { name: '年糕', breed: '中华田园橘猫', sex: '公', birthday: day(-250), arrival, photo: 'home.jpg' },
    entries: [
      {
        id: 'sun', date: localMinute(new Date(Math.min(now.getTime(), new Date(day(0) + 'T14:32').getTime()))),
        photo: 'sun.jpg', tags: ['日常', '睡姿'], liked: false,
        text: '阳光从窗帘的缝隙里溜进来，年糕伸直了两只小爪子，睡了整整一个下午。',
      },
      {
        id: 'play', date: day(-1) + 'T09:18', photo: 'play.jpg', tags: ['卖萌', '日常'], liked: true,
        text: '刚说完早安，就收到了一只软乎乎的小爪子。',
      },
      {
        id: 'lunch', date: day(-4) + 'T12:06', photo: 'lunch.jpg', tags: ['干饭', '第一次'], liked: false,
        text: '第一次用新饭碗，吃得一粒都没剩。舔完嘴巴，又看了我好一会儿。',
      },
    ],
    milestones: [
      { id: 'purr', date: day(-182), photo: 'purr.jpg', title: '第一次呼噜', note: '靠着我的手睡着了，掌心里传来很轻很轻的震动。' },
      { id: 'home', date: arrival, photo: 'home.jpg', title: '到家第一天', note: '从纸箱里探出一个小脑袋。你好，年糕。' },
    ],
    weights: [1.32, 1.94, 2.45, 2.87, 3.26].map((kg, i) => ({
      id: 'weight-' + i, date: day(-125 + i * 30), kg,
    })),
    memos: [
      { id: 'exam', date: day(7), title: '常规体检', note: '带上疫苗本和最近的体重记录。', done: false },
      { id: 'vaccine', date: day(-36), title: '猫三联疫苗', note: '接种后留院观察，一切正常。', done: true },
    ],
  }
}

// Local calendar dates are stored without a timezone. Subtract UTC midnights
// so daylight saving changes never turn one calendar day into zero or two.
function age(profile: Profile, today: string) {
  const [y, m, d] = today.split('-').map(Number)
  const [by, bm, bd] = profile.birthday.split('-').map(Number)
  const last = new Date(y, m, 0).getDate()
  return {
    days: Math.max(0, (Date.parse(today) - Date.parse(profile.arrival)) / dayMs),
    months: Math.max(0, (y - by) * 12 + m - bm - Number(d < Math.min(bd, last))),
  }
}

function readJournal(key: string, initial?: Journal) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return { data: initial ?? seedData(), fresh: true }
    const data: Journal = JSON.parse(raw)
    if (!data.profile || ![data.entries, data.milestones, data.weights, data.memos].every(Array.isArray)) {
      throw new Error('Invalid journal')
    }
    return { data }
  } catch {
    return { data: initial ?? seedData(), blocked: true }
  }
}

function useJournal(key: string, initial?: Journal) {
  const [snapshot] = useState(() => readJournal(key, initial))
  const [data, setData] = useState(snapshot.data)
  const [notice, setNotice] = useState('')
  const [today, setToday] = useState(() => localDate())

  useEffect(() => {
    if (snapshot.fresh) {
      try {
        localStorage.setItem(key, JSON.stringify(snapshot.data))
      } catch {
        queueMicrotask(() => setNotice('无法写入本地存储，请检查浏览器设置和剩余空间。'))
      }
    }
    function sync(event: StorageEvent) {
      if (event.key !== key || !event.newValue) return
      const next = readJournal(key)
      if (!next.blocked) setData(next.data)
    }
    const tick = () => setToday(localDate())
    const timer = window.setInterval(tick, 60000)
    window.addEventListener('focus', tick)
    window.addEventListener('storage', sync)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', tick)
      window.removeEventListener('storage', sync)
    }
  }, [key, snapshot])

  // Commit before updating the UI. A failed write leaves the editor and draft intact.
  function save(next: Journal) {
    if (snapshot.blocked) return '本地数据无法读取，已暂停写入以保护原记录。'
    try {
      localStorage.setItem(key, JSON.stringify(next))
      setData(next)
      setNotice('')
      return ''
    } catch {
      return '没有保存成功。请检查浏览器存储权限，或移除照片后重试。'
    }
  }
  return { data, today, save, notice: snapshot.blocked ? '本地记录无法读取，当前仅可预览。' : notice, setNotice }
}

function upsert<T extends { id: string }>(list: T[], item: T) {
  return [item, ...list.filter(row => row.id !== item.id)]
}

function Photo({ file, alt, className }: { file: string; alt: string; className?: string }) {
  const src = usePhoto(file)
  return <img src={src} className={className} alt={alt} loading="lazy" decoding="async" />
}

function Companion({ profile, today, onClick }: { profile: Profile; today: string; onClick?: () => void }) {
  const { months, days } = age(profile, today)
  const Sex = profile.sex === '公' ? Mars : Venus
  const body = (
    <>
      {onClick && <Photo file={profile.photo} alt="" className="mi-avatar" />}
      <div className="min-w-0 flex-1 text-left">
        <div className="flex items-center gap-1.5">
          <span className="mi-serif truncate text-[21px] tracking-wider">{profile.name}</span>
          {profile.sex !== '未知' && <Sex size={15} className="mi-muted" aria-label={profile.sex} />}
        </div>
        <span className="mi-muted mt-0.5 block truncate text-xs">{profile.breed}</span>
      </div>
      <div className="mi-stats">
        <div><strong>{days}</strong>陪伴天数</div>
        <div><strong>{months}</strong>当前月龄</div>
      </div>
      {onClick && <ChevronRight className="mi-muted" size={16} />}
    </>
  )
  return onClick ? (
    <button className="mi-companion" onClick={onClick} aria-label={'查看' + profile.name + '的档案'}>{body}</button>
  ) : <div className="mi-companion">{body}</div>
}

type Preview = { photo: string; title: string; caption?: string }

function EntryCard({ entry, today, onEdit, onPhoto, onTag, onLike }: {
  entry: Entry; today: string; onEdit: () => void; onPhoto: () => void; onTag: (tag: string) => void; onLike: () => void
}) {
  const stamp = new Date(entry.date)
  const year = stamp.getFullYear()
  const [expanded, setExpanded] = useState(false)
  const long = entry.text.length > 110 || entry.text.split('\n').length > 4
  return (
    <article className="mi-card mi-entry">
      <header className="mb-4 flex items-center justify-between">
        <time dateTime={entry.date} className="flex items-center gap-3" title={entry.date.replace('T', ' ')}>
          <span className="mi-serif text-[36px] leading-none tracking-tight">{two(stamp.getDate())}</span>
          <span className="mi-muted flex flex-col gap-0.5 text-xs leading-snug">
            <span className="text-[13px] text-(--mi-ink)">
              {year !== Number(today.slice(0, 4)) && year + ' 年 '}{stamp.getMonth() + 1} 月 · 周{'日一二三四五六'[stamp.getDay()]}
            </span>
            <span className="tracking-wider">{entry.date.slice(11, 16)}</span>
          </span>
        </time>
        <button className="mi-icon mi-muted -mr-2" aria-label="编辑日记" onClick={onEdit}><Ellipsis size={21} /></button>
      </header>
      {entry.photo && (
        <button className="mi-photo" onClick={onPhoto} aria-label="查看日记照片">
          <Photo file={entry.photo} alt={entry.text || '日记照片'} />
        </button>
      )}
      {entry.text && (
        <p className={`mi-prose ${entry.photo ? 'mt-4' : ''} ${long ? expanded ? 'mi-enter' : 'line-clamp-4' : ''}`}>
          {entry.text}
        </p>
      )}
      {long && <button className="mi-muted mt-2 text-sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? '收起' : '展开全文'}
      </button>}
      <footer className="mi-muted mt-3 -mb-1.5 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-4 text-[13px]">
          {entry.tags.map(tag => <button key={tag} className="min-h-8" onClick={() => onTag(tag)}># {tag}</button>)}
        </div>
        <button className="mi-icon -mr-2" onClick={onLike} aria-label={entry.liked ? '取消收藏' : '收藏日记'} aria-pressed={entry.liked}>
          <Heart size={19} fill={entry.liked ? 'currentColor' : 'none'} />
        </button>
      </footer>
    </article>
  )
}

function Sheet({ title, children, close, photo = false }: {
  title: string; children: ReactNode; close: () => void; photo?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog
      className={`mi-sheet ${photo ? 'mi-lightbox' : ''}`} ref={ref} aria-label={title}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.currentTarget === event.target) close() }}
    >
      <div>
        <header className="mb-5 flex items-center justify-between gap-3">
          <h2 className="mi-serif truncate text-[22px] tracking-wide">{title}</h2>
          <button className="mi-icon -mr-2" onClick={close} aria-label="关闭"><X size={20} /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

function Calendar({ entries, today, selected, choose }: {
  entries: Entry[]; today: string; selected: string; choose: (day: string) => void
}) {
  const [month, setMonth] = useState(() => new Date((selected || today).slice(0, 7) + '-01T12:00'))
  const days = new Set(entries.map(row => row.date.slice(0, 10)))
  const y = month.getFullYear()
  const m = month.getMonth()
  const count = new Date(y, m + 1, 0).getDate()
  const prefix = localDate(month).slice(0, 8)
  const oldest = entries.reduce((first, e) => e.date < first ? e.date : first, today).slice(0, 7)
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <button className="mi-icon" aria-label="上个月" disabled={prefix.slice(0, 7) <= oldest}
          onClick={() => setMonth(new Date(y, m - 1, 1))}><ChevronLeft size={18} /></button>
        <span className="mi-serif text-lg">{y} 年 {m + 1} 月</span>
        <button className="mi-icon" aria-label="下个月" disabled={prefix.slice(0, 7) >= today.slice(0, 7)}
          onClick={() => setMonth(new Date(y, m + 1, 1))}><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from('一二三四五六日', day => <span className="mi-muted mb-1 text-xs" key={day}>{day}</span>)}
        {Array.from({ length: count }, (_, i) => {
          const value = prefix + two(i + 1)
          return (
            <button key={value} disabled={!days.has(value)} aria-label={value} aria-pressed={value === selected}
              className="mi-serif aspect-square rounded-full text-base enabled:bg-(--mi-soft)"
              style={i === 0 ? { gridColumnStart: (month.getDay() + 6) % 7 + 1 } : undefined}
              onClick={() => choose(value)}>{i + 1}</button>
          )
        })}
      </div>
      <button className="mi-muted mt-5 min-h-10 w-full" onClick={() => choose('')}>查看全部日期</button>
    </>
  )
}

function Timeline({ data, today, tags, onEdit, onPhoto, onLike, onProfile, title, subtitle, toTop }: {
  data: Journal; today: string; tags: string[]; onEdit: (entry?: Entry) => void; onPhoto: (item: Preview) => void
  onLike: (entry: Entry) => void; onProfile: () => void; title: string; subtitle: string; toTop: () => void
}) {
  const [tag, setTag] = useState('')
  const [search, setSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState(false)
  const [calendar, setCalendar] = useState(false)
  const [date, setDate] = useState('')
  const keyword = query.trim().toLowerCase()
  const filtered = data.entries.filter(e =>
    (!date || e.date.startsWith(date)) && (!favorites || e.liked) && (!tag || e.tags.includes(tag))
    && (!keyword || [e.text, ...e.tags].join(' ').toLowerCase().includes(keyword)),
  ).sort(newest)

  function clearSearch() {
    setSearch(false)
    setQuery('')
    setFavorites(false)
  }

  return (
    <>
      <header className="mi-heading">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <h1 className="mi-title">{title}</h1>
          <span className="mi-subtitle">{subtitle}</span>
        </div>
        <div className="-mr-2 flex gap-1">
          <button className="mi-icon" aria-label="搜索日记" aria-expanded={search}
            onClick={() => search ? clearSearch() : setSearch(true)}><Search size={21} /></button>
          <button className="mi-icon" aria-label="日记日历" aria-pressed={!!date}
            onClick={() => setCalendar(true)}><CalendarDays size={21} /></button>
        </div>
      </header>
      {search ? (
        <div className="flex items-center gap-1">
          <input type="search" className="mi-input" placeholder="搜索日记和标签" aria-label="搜索日记和标签"
            autoFocus value={query} onChange={event => setQuery(event.target.value)} />
          <button className="mi-icon" aria-label="只看收藏" aria-pressed={favorites}
            onClick={() => setFavorites(!favorites)}><Heart size={19} fill={favorites ? 'currentColor' : 'none'} /></button>
          <button className="mi-icon -mr-2" aria-label="关闭搜索" onClick={clearSearch}><X size={19} /></button>
        </div>
      ) : <Companion profile={data.profile} today={today} onClick={onProfile} />}
      <div role="group" aria-label="按标签筛选" className="mi-tabs">
        {['', ...tags].map(t => (
          <button key={t} aria-pressed={tag === t} onClick={() => setTag(t)}>{t || '全部'}</button>
        ))}
      </div>
      {date && (
        <button className="mi-muted mb-5 flex items-center gap-3 text-sm" onClick={() => setDate('')}>
          {date} <X size={15} aria-label="清除日期" />
        </button>
      )}
      <div className="mi-stack mi-enter" key={tag + date + favorites}>
        {filtered.map(entry => (
          <EntryCard key={entry.id} entry={entry} today={today} onEdit={() => onEdit(entry)}
            onLike={() => onLike(entry)} onTag={t => { setTag(t); toTop() }}
            onPhoto={() => onPhoto({ photo: entry.photo, title: entry.date.replace('T', ' '), caption: entry.text })} />
        ))}
        {!filtered.length && (
          <div className="mi-empty">
            {data.entries.length ? (
              <>
                <p>没有符合条件的日记</p>
                <button onClick={() => { setTag(''); setDate(''); clearSearch() }}>查看全部日记</button>
              </>
            ) : <button onClick={() => onEdit()}>写下第一篇日记</button>}
          </div>
        )}
      </div>
      {calendar && (
        <Sheet title="日记日历" close={() => setCalendar(false)}>
          <Calendar entries={data.entries} selected={date} today={today}
            choose={day => { setDate(day); setCalendar(false); setTag(''); clearSearch() }} />
        </Sheet>
      )}
    </>
  )
}

function Albums({ milestones, onEdit, onPhoto }: {
  milestones: Milestone[]; onEdit: (item?: Milestone) => void; onPhoto: (item: Preview) => void
}) {
  return (
    <div className="mi-albums">
      {[...milestones].sort(newest).map(item => (
        <article className="min-w-0" key={item.id}>
          {item.photo ? (
            <button className="mi-photo" aria-label={'查看' + item.title}
              onClick={() => onPhoto({ photo: item.photo, title: item.title, caption: item.note })}>
              <Photo file={item.photo} alt={item.title} className={item.photo === 'purr.jpg' ? 'object-right' : ''} />
            </button>
          ) : (
            <button className="mi-photo mi-serif flex items-center justify-center bg-(--mi-soft) text-xl"
              aria-label="添加纪念照片" onClick={() => onEdit(item)}>{item.date.slice(5).replace('-', ' / ')}</button>
          )}
          <button className="mt-3 block w-full text-left wrap-anywhere" onClick={() => onEdit(item)}>
            <time className="mi-serif mi-muted text-[13px] tracking-wider">{item.date.replaceAll('-', '.')}</time>
            <span className="mi-serif mt-1 flex items-center justify-between gap-1 text-[17px]">
              {item.title}<Pencil size={14} className="mi-muted" />
            </span>
            <span className="mi-muted mt-1 line-clamp-3 text-[13px] leading-[1.7] whitespace-pre-wrap">{item.note}</span>
          </button>
        </article>
      ))}
      {!milestones.length && <div className="mi-empty col-span-2"><button onClick={() => onEdit()}>添加第一个里程碑</button></div>}
    </div>
  )
}

function ProfileView({ profile, today, onPhoto, onEdit, onTheme }: {
  profile: Profile; today: string; onPhoto: (preview: Preview) => void; onEdit: () => void; onTheme?: () => void
}) {
  return (
    <div className="mi-stack">
      <section className="mi-card">
        <button className="mi-photo" aria-label="查看头像" onClick={() => onPhoto({ photo: profile.photo, title: profile.name })}>
          <Photo file={profile.photo} alt={profile.name} />
        </button>
        <div className="mt-6"><Companion profile={profile} today={today} /></div>
      </section>
      <section className="mi-card">
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-5">
          {Object.entries({ 名字: profile.name, 品种: profile.breed, 性别: profile.sex, 生日: profile.birthday, 到家日期: profile.arrival }).map(
            ([key, value]) => (
              <div key={key} className="contents">
                <dt className="mi-muted">{key}</dt>
                <dd className="text-right wrap-anywhere">{value}</dd>
              </div>
            ),
          )}
        </dl>
        <button className="mi-action mt-6 w-full" onClick={onEdit}><Pencil size={16} />编辑档案</button>
      </section>
      {onTheme && <button className="flex min-h-10 items-center justify-between" onClick={onTheme}>
        切换明暗模式 <span className="flex gap-2"><Sun size={18} /><Moon size={18} /></span>
      </button>}
      <p className="mi-muted text-xs leading-6">记录和照片只保存在当前浏览器。清除网站数据会同时删除这些记录，请保留照片原件。</p>
    </div>
  )
}

function HealthView({ weights, memos, onWeight, onMemo, onToggle }: {
  weights: Weight[]
  memos: Memo[]
  onWeight: (item?: Weight) => void
  onMemo: (item?: Memo) => void
  onToggle: (item: Memo) => void
}) {
  const gradient = useId()
  const [historyOpen, setHistoryOpen] = useState(false)
  const history = [...weights].sort(newest)
  const [latest, previous] = history
  const delta = previous ? Number((latest.kg - previous.kg).toFixed(3)) : 0
  const points = history.map(({ date, kg }) => ({ day: Date.parse(date), kg })).reverse()
  const reminders = [...memos].sort((a, b) =>
    a.done !== b.done ? Number(a.done) - Number(b.done)
      : a.done ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date),
  )
  const action = 'mi-action text-[13px]'
  const axis = { fill: 'var(--mi-muted)', fontSize: 11 }
  const dateLabel = (day: number) => Number.isFinite(day) ? new Date(day).toISOString().slice(0, 10) : ''

  return (
    <div className="mi-stack">
      <section className="mi-card min-w-0">
        <div className="flex items-center justify-between gap-1">
          <h3 className="mi-serif text-lg">
            体重曲线
          </h3>
          <button type="button" className={action} onClick={() => onWeight()}>
            <Plus size={16} />记体重
          </button>
        </div>
        {latest ? (
          <>
            <div className="my-3 flex flex-wrap items-baseline gap-x-3">
              <strong className="mi-serif text-[32px] leading-tight tracking-tight tabular-nums">
                {latest.kg} <span className="text-base font-medium">kg</span>
              </strong>
              {previous && (
                <span className="text-xs text-(--mi-muted)">
                  {delta ? `较上次 ${delta > 0 ? '+' : ''}${delta} kg` : '与上次持平'}
                </span>
              )}
            </div>
            <div role="group" aria-label="体重变化，单位千克。可在体重历史中查看和编辑每条记录。">
              <ResponsiveContainer width="100%" height={166} minWidth={0}>
                <AreaChart data={points} margin={{ top: 8, right: 18, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="var(--mi-sage)" stopOpacity={0.13} />
                      <stop offset="100%" stopColor="var(--mi-sage)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--mi-line)" strokeDasharray="3 4" />
                  <XAxis
                    dataKey="day" type="number" domain={points.length > 1
                      ? ['dataMin', 'dataMax'] : [points[0].day - dayMs, points[0].day + dayMs]}
                    ticks={points.map(p => p.day)} tickFormatter={day => dateLabel(day).slice(5).replace('-', '/')}
                    axisLine={false} tickLine={false} tick={axis} tickMargin={9}
                    minTickGap={12} interval="preserveStartEnd"
                  />
                  <YAxis width={33} tickCount={4} axisLine={false} tickLine={false} tick={axis}
                    domain={[(min: number) => Math.max(0, min - 0.1), (max: number) => max + 0.1]} />
                  <Tooltip
                    labelFormatter={day => dateLabel(Number(day))}
                    formatter={kg => [`${kg} kg`, '体重']}
                    contentStyle={{ background: 'var(--mi-paper)', border: '1px solid var(--mi-line)', borderRadius: 12, fontSize: 12 }}
                    itemStyle={{ color: 'var(--mi-accent)' }} cursor={{ stroke: 'var(--mi-sage)' }}
                  />
                  <Area type="monotone" dataKey="kg" stroke="var(--mi-sage)" strokeWidth={1.8}
                    fill={`url(#${gradient})`} dot={points.length < 24 && { r: 3, fill: 'var(--mi-paper)', strokeWidth: 1.5 }}
                    activeDot={{ r: 5 }} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <button type="button" aria-expanded={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}
              className="mt-2 flex min-h-12 w-full items-center justify-between border-t border-(--mi-line) text-[13px]">
              体重历史
              <span className="flex items-center gap-1 text-(--mi-muted)">
                {history.length} 条 <ChevronDown size={16} className={historyOpen ? 'rotate-180' : ''} />
              </span>
            </button>
            {historyOpen && history.map(item => (
              <button type="button" key={item.id} onClick={() => onWeight(item)}
                className="mi-enter flex min-h-11 w-full items-center gap-2 border-t border-(--mi-line) text-[13px] tabular-nums">
                <time dateTime={item.date} className="mr-auto text-(--mi-muted)">{item.date}</time>
                {item.kg} kg <ChevronRight size={15} className="text-(--mi-muted)" />
              </button>
            ))}
          </>
        ) : <p className="py-9 text-center text-sm text-(--mi-muted)">记下第一次称重，看看它的变化吧</p>}
      </section>
      <section className="mi-card">
        <div className="mb-1 flex items-center justify-between gap-1">
          <h3 className="mi-serif text-lg">
            健康备忘录
          </h3>
          <button type="button" className={action} onClick={() => onMemo()}>
            <Plus size={16} />记事项
          </button>
        </div>
        {reminders.map(item => (
          <div key={item.id} className="flex items-center gap-2">
            <button type="button" className="min-w-0 flex-1 py-3.5 text-left wrap-anywhere" onClick={() => onMemo(item)}>
              <strong className="block font-medium">{item.title}</strong>
              <time dateTime={item.date} className="mt-1 block text-xs text-(--mi-muted) tabular-nums">{item.date}</time>
              {item.note && <p className="mt-1 text-[13px] leading-[1.7] whitespace-pre-wrap text-(--mi-muted)">{item.note}</p>}
            </button>
            <button type="button" aria-pressed={item.done} aria-label={`${item.title}，标记为${item.done ? '待办' : '已完成'}`}
              className="grid min-h-11 shrink-0 place-items-center" onClick={() => onToggle(item)}>
              <span className={`flex items-center gap-1 py-1.5 text-xs font-medium ${item.done
                ? 'text-(--mi-sage)'
                : 'text-(--mi-muted)'}`}>
                {item.done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                {item.done ? '已完成' : '待办'}
              </span>
            </button>
          </div>
        ))}
        {!reminders.length && <p className="py-9 text-center text-sm text-(--mi-muted)">还没有健康事项</p>}
      </section>
    </div>
  )
}

async function compressPhoto(file: File) {
  const img = new Image()
  const url = URL.createObjectURL(file)
  try {
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    const ratio = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight))
    canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.fillStyle = '#FAF8F5'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.78)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 grid-cols-1 gap-2">
      <span className="mi-muted text-[13px]">{label}</span>
      {children}
    </label>
  )
}

const names = { entries: '日记', profile: '档案', milestones: '里程碑', weights: '体重', memos: '健康事项' }

function EditorSheet({ editor, data, tags, today, onSave, close }: {
  editor: Editor; data: Journal; tags: string[]; today: string; onSave: (next: Journal) => string; close: () => void
}) {
  const { kind, item } = editor
  const editing = Boolean(item)
  const isPost = kind === 'entries'
  const isProfile = kind === 'profile'
  const title = editing ? '编辑' + names[kind] : isPost ? '写日记' : '添加' + names[kind]
  const [stamp] = useState(localMinute)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [photo, setPhoto] = useState(item && 'photo' in item ? item.photo : '')
  const [selected, setSelected] = useState(isPost ? item?.tags ?? [] : [])
  const [done, setDone] = useState(kind === 'memos' && !!item?.done)
  const pick = useRef<HTMLInputElement>(null)

  async function upload(file?: File) {
    if (!file) return
    setPending(true)
    setError('')
    try {
      setPhoto(await compressPhoto(file))
    } catch {
      setError('无法读取这张照片，请选择浏览器支持的图片。')
    } finally {
      setPending(false)
    }
  }

  function remove() {
    if (kind === 'profile' || !item) return
    setError(onSave({ ...data, [kind]: data[kind].filter(row => row.id !== item.id) }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || confirm) return
    const fd = new FormData(event.currentTarget)
    const value = (key: string) => String(fd.get(key) ?? '').trim()
    const date = value('date')
    const id = item && 'id' in item ? item.id : crypto.randomUUID?.() ?? String(Date.now())
    const note = value('note')
    const title = value('title')
    if ((kind === 'milestones' || kind === 'memos') && !title) return setError('请填写' + names[kind] + '名称。')
    switch (kind) {
      case 'profile': {
        const name = value('name')
        const breed = value('breed')
        const sex = value('sex') as Profile['sex']
        const birthday = value('birthday')
        const arrival = value('arrival')
        if (!name || !breed) return setError('请填写名字和品种。')
        if (birthday > arrival) return setError('到家日期不能早于生日。')
        setError(onSave({ ...data, profile: { name, breed, sex, birthday, arrival, photo } }))
        break
      }
      case 'entries': {
        if (!note && !photo) return setError('请写点文字或添加照片。')
        const entry = { id, date, photo, text: note, tags: selected, liked: item?.liked ?? false }
        setError(onSave({ ...data, entries: upsert(data.entries, entry) }))
        break
      }
      case 'milestones':
        setError(onSave({ ...data, milestones: upsert(data.milestones, { id, date, title, note, photo }) }))
        break
      case 'weights': {
        const kg = Number(value('kg'))
        if (!Number.isFinite(kg) || kg <= 0) return setError('请输入大于 0 的体重。')
        if (data.weights.some(w => w.date === date && w.id !== id)) {
          return setError('当天已有体重记录，请在体重历史中修改。')
        }
        setError(onSave({ ...data, weights: upsert(data.weights, { id, date, kg }) }))
        break
      }
      case 'memos':
        setError(onSave({ ...data, memos: upsert(data.memos, { id, date, title, note, done }) }))
    }
  }

  return (
    <Sheet title={title} close={close}>
      <form className="grid min-w-0 grid-cols-1 gap-5" onSubmit={submit}>
        {(isProfile || isPost || kind === 'milestones') && (
          <div className="relative">
            <input ref={pick} type="file" accept="image/*" aria-label="选择本地照片" hidden
              onChange={event => {
                void upload(event.target.files?.[0])
                event.target.value = ''
              }} />
            <button type="button" className="mi-picker" disabled={pending}
              aria-label={photo ? '更换照片' : '添加照片'} onClick={() => pick.current?.click()}>
              {photo && <Photo file={photo} alt="已选择的照片" className="max-h-[min(14dvh,118px)] max-w-full object-contain" />}
              <span className="flex items-center gap-2"><ImagePlus size={17} />
                {pending ? '正在处理照片…' : isProfile ? '更换头像' : photo ? '更换照片' : '添加照片'}
              </span>
            </button>
            {photo && !isProfile && (
              <button type="button" className="mi-icon absolute top-1 right-1 rounded-full bg-(--mi-paper)"
                aria-label="移除照片" disabled={pending} onClick={() => setPhoto('')}><X size={15} /></button>
            )}
          </div>
        )}
        {isProfile ? (
          <>
            <Field label="名字"><input name="name" className="mi-input" defaultValue={item.name} maxLength={24} required /></Field>
            <Field label="品种"><input name="breed" className="mi-input" defaultValue={item.breed} maxLength={40} required /></Field>
            <Field label="性别">
              <select name="sex" className="mi-input" defaultValue={item.sex}>
                <option>公</option><option>母</option><option>未知</option>
              </select>
            </Field>
            <Field label="生日"><input className="mi-input" type="date" name="birthday" max={today} defaultValue={item.birthday} required /></Field>
            <Field label="到家日期"><input className="mi-input" type="date" name="arrival" max={today} defaultValue={item.arrival} required /></Field>
          </>
        ) : (
          <>
            {(kind === 'milestones' || kind === 'memos') && (
              <Field label={kind === 'milestones' ? '里程碑名称' : '项目名称'}>
                <input name="title" type="text" className="mi-input" defaultValue={item?.title}
                  placeholder={kind === 'milestones' ? '例如第一次换牙' : '例如体内外驱虫'} required maxLength={60} />
              </Field>
            )}
            {kind === 'weights' ? (
              <Field label="体重（kg）">
                <input type="number" name="kg" className="mi-input" inputMode="decimal" placeholder="0.00"
                  min="0.001" step="0.001" defaultValue={item?.kg} required />
              </Field>
            ) : (
              <Field label={isPost ? '日记' : kind === 'milestones' ? '纪念文字' : '备注'}>
                <textarea className="mi-input" name="note" rows={isPost ? 4 : 3}
                  placeholder={isPost ? '今天发生了什么？' : '写下想记住的细节'}
                  defaultValue={isPost ? item?.text : item?.note} />
              </Field>
            )}
            {isPost && (
              <fieldset>
                <legend className="mi-muted mb-2 text-[13px]">快捷标签</legend>
                <div className="flex flex-wrap gap-2">
                  {tags.map(t => {
                    const active = selected.includes(t)
                    return <button type="button" key={t} aria-pressed={active} className="mi-tag"
                      onClick={() => setSelected(active ? selected.filter(v => v !== t) : [...selected, t])}>#{t}</button>
                  })}
                </div>
              </fieldset>
            )}
            <Field label={isPost ? '记录时间' : '日期'}>
              <input name="date" type={isPost ? 'datetime-local' : 'date'} className="mi-input"
                defaultValue={item?.date ?? (isPost ? stamp : today)}
                max={isPost ? today + 'T23:59' : kind === 'memos' ? undefined : today} required />
            </Field>
            {kind === 'memos' && (
              <button type="button" className="flex min-h-10 items-center gap-2" aria-pressed={done} onClick={() => setDone(!done)}>
                {done ? <CheckCircle2 size={18} /> : <Circle size={18} />}{done ? '已完成' : '待办'}
              </button>
            )}
          </>
        )}
        <footer className="mi-submit">
          {error && <p className="mi-error mb-3" role="alert">{error}</p>}
          {confirm ? (
            <div key="confirm" className="flex flex-wrap items-center justify-between gap-3">
              <p>删除这条{names[kind]}？</p>
              <button type="button" className="mi-muted" onClick={() => setConfirm(false)}>取消</button>
              <button type="button" className="mi-primary" onClick={remove}>确认删除</button>
            </div>
          ) : (
            <div key="actions" className="flex items-center gap-4">
              {editing && !isProfile && (
                <button type="button" className="mi-icon mi-muted" aria-label="删除记录" onClick={() => setConfirm(true)}>
                  <Trash2 size={18} />
                </button>
              )}
              <button type="submit" className="mi-primary flex-1" disabled={pending}>{isPost && !editing ? '发布' : '保存'}</button>
            </div>
          )}
        </footer>
      </form>
    </Sheet>
  )
}

export function MimiJi({
  title = '咪咪记', subtitle = 'Mimi Journal', height = '100dvh', maxWidth = 430,
  storageKey = 'mimi-ji.journal.v1', photoBase = defaultPhotos, initialData, navigation, tags = defaultTags, inheritTheme = false,
}: MimiJiProps = {}) {
  const { data, today, save, notice, setNotice } = useJournal(storageKey, initialData)
  const [page, setPage] = useState<Page>('timeline')
  const [revision, setRevision] = useState(0)
  const [editor, setEditor] = useState<Editor>()
  const [preview, setPreview] = useState<Preview>()
  const root = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const links = { ...tabs, ...navigation }
  const toTop = () => scroll.current?.scrollTo({ top: 0 })
  const close = () => setEditor(undefined)

  function navigate(next: Page) {
    setPage(next)
    toTop()
  }

  function store(next: Journal) {
    const error = save(next)
    if (error) return error
    if (editor?.kind === 'entries' && !editor.item) {
      setRevision(n => n + 1)
      toTop()
    }
    close()
    return ''
  }

  function changeTheme() {
    const dark = root.current && getComputedStyle(root.current).colorScheme === 'dark'
    setNotice(save({ ...data, theme: dark ? 'light' : 'dark' }))
  }

  return (
    <PhotoBase.Provider value={photoBase}>
      <div ref={root} lang="zh-CN" className="mi-app"
        style={{ maxWidth, height, colorScheme: inheritTheme ? undefined : data.theme }} data-dark={!inheritTheme && data.theme === 'dark'}>
        <style>{styles}</style>
        <div className="mi-scroll" ref={scroll}>
          {notice && <p className="mi-error mb-5" role="alert">{notice}</p>}
          <div className="mi-enter" key={page + revision}>
            {page !== 'timeline' && (
              <header className="mi-heading">
                <h1 className="mi-title">{links[page].label}</h1>
                {page === 'milestones' && (
                  <button className="mi-action" aria-label="添加里程碑" onClick={() => setEditor({ kind: 'milestones' })}>
                    <Plus size={16} />添加
                  </button>
                )}
              </header>
            )}
            {page === 'timeline' && (
              <Timeline title={title} subtitle={subtitle} data={data} today={today} tags={tags}
                onEdit={item => setEditor({ kind: 'entries', item })} onPhoto={setPreview}
                onLike={entry => setNotice(save({ ...data, entries: upsert(data.entries, { ...entry, liked: !entry.liked }) }))}
                onProfile={() => navigate('profile')} toTop={toTop} />
            )}
            {page === 'health' && (
              <HealthView weights={data.weights} memos={data.memos}
                onWeight={item => setEditor({ kind: 'weights', item })}
                onMemo={item => setEditor({ kind: 'memos', item })}
                onToggle={memo => setNotice(save({ ...data, memos: upsert(data.memos, { ...memo, done: !memo.done }) }))} />
            )}
            {page === 'milestones' && (
              <Albums milestones={data.milestones} onPhoto={setPreview}
                onEdit={item => setEditor({ kind: 'milestones', item })} />
            )}
            {page === 'profile' && (
              <ProfileView profile={data.profile} today={today} onPhoto={setPreview}
                onEdit={() => setEditor({ kind: 'profile', item: data.profile })} onTheme={inheritTheme ? undefined : changeTheme} />
            )}
          </div>
        </div>
        {page === 'timeline' && (
          <button className="mi-fab" aria-label="写日记" onClick={() => setEditor({ kind: 'entries' })}>
            <Plus size={26} />
          </button>
        )}
        <nav className="mi-nav" aria-label={title}>
          {(Object.keys(links) as Page[]).map(id => {
            const { label, icon: Icon } = links[id]
            return (
              <button key={id} onClick={() => navigate(id)} aria-current={page === id ? 'page' : undefined}>
                <Icon size={22} />{label}
              </button>
            )
          })}
        </nav>
        {editor && (
          <EditorSheet editor={editor} today={today} data={data} tags={tags} onSave={store} close={close} />
        )}
        {preview && (
          <Sheet title={preview.title} close={() => setPreview(undefined)} photo>
            <Photo file={preview.photo} alt={preview.title} className="mx-auto max-h-[70dvh] w-full rounded-[14px] object-contain" />
            {preview.caption && <p className="mi-prose mt-5">{preview.caption}</p>}
          </Sheet>
        )}
      </div>
    </PhotoBase.Provider>
  )
}

export default MimiJi

// Keep the component portable when copied out of the gallery.
const styles = `
.mi-app {
  --mi-bg: light-dark(#FAF8F5, #242321);
  --mi-paper: light-dark(#FFFFFF, #302e2b);
  --mi-ink: light-dark(#2C2A29, #f1ede6);
  --mi-muted: light-dark(#8C857B, #b8afa3);
  --mi-line: light-dark(#EFECE6, #403e39);
  --mi-soft: light-dark(#f3efe9, #3c3934);
  --mi-accent: #D49A79;
  --mi-sage: light-dark(#8FA391, #acc1ae);
  --mi-serif: Georgia, 'Noto Serif SC', 'Songti SC', 'STSong', serif;
  --mi-gutter: clamp(16px, 5.5cqi, 24px);
  --mi-bottom: calc(76px + env(safe-area-inset-bottom, 0px));
  position: relative; isolation: isolate; container-type: size;
  width: 100%; margin-inline: auto; overflow: hidden;
  font: 400 14px/1.7 Inter, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  letter-spacing: .035em; color: var(--mi-ink); background: var(--mi-bg);
}
.mi-app button {
  -webkit-tap-highlight-color: transparent; cursor: pointer;
  transition: color .3s ease-out, background-color .3s ease-out, opacity .3s ease-out, transform .3s ease-out;
}
.mi-app button:disabled { opacity: .33; cursor: default }
.mi-app button:enabled:active { transform: scale(.965) }
.mi-app button[aria-pressed=true], .mi-app button[aria-expanded=true] { color: var(--mi-accent) }
.mi-app :focus-visible { outline: 2px solid var(--mi-accent); outline-offset: 3px }
.mi-app svg.lucide { stroke-width: 1.5; flex-shrink: 0 }
.mi-app ::selection { background: #d49a7940 }
.mi-scroll {
  height: 100%; overflow: auto; overscroll-behavior: var(--mi-overscroll, contain); scrollbar-width: none;
  padding: calc(24px + env(safe-area-inset-top, 0px)) var(--mi-gutter) calc(var(--mi-bottom) + 84px);
}
.mi-scroll::-webkit-scrollbar, .mi-tabs::-webkit-scrollbar { display: none }
.mi-muted { color: var(--mi-muted) }
.mi-serif, .mi-title, .mi-stats strong { font-family: var(--mi-serif); font-weight: 500 }
.mi-title { font-size: 28px; letter-spacing: .09em; line-height: 1.4 }
.mi-subtitle { font: italic 14px Georgia, serif; color: var(--mi-muted); letter-spacing: .015em }
.mi-prose { white-space: pre-wrap; overflow-wrap: anywhere; font-size: 15px; line-height: 1.75; letter-spacing: .045em }
.mi-heading { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 26px }
.mi-icon { width: 38px; height: 38px; display: inline-grid; place-items: center; flex: none; border-radius: 50% }
.mi-companion { display: flex; align-items: center; gap: 13px; width: 100%; line-height: 1.5 }
.mi-avatar { width: 58px; aspect-ratio: 1; border-radius: 50%; object-fit: cover; object-position: 63% 50% }
.mi-stats { display: flex; align-items: center; gap: clamp(14px, 6cqi, 26px); text-align: center; flex: none; font-size: 11px; color: var(--mi-muted) }
.mi-stats strong { display: block; font-size: 25px; color: var(--mi-ink); letter-spacing: 0; line-height: 1.35; margin-bottom: 2px }
.mi-tabs {
  display: flex; justify-content: space-between; gap: 14px; margin: 24px 0 20px; overflow-x: auto;
  color: var(--mi-muted); white-space: nowrap; scrollbar-width: none;
}
.mi-tabs button { position: relative; padding-block: 8px 11px; flex-shrink: 0 }
.mi-tabs button::after {
  content: ''; position: absolute; inset: auto 15% 2px; height: 1.5px; background: currentColor;
  transform: scaleX(0); transition: transform .3s ease-out;
}
.mi-tabs button[aria-pressed=true]::after { transform: scaleX(1) }
.mi-stack { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px }
.mi-card {
  background: var(--mi-paper); border: 1px solid var(--mi-line);
  border-radius: 21px; padding: 20px; box-shadow: 0 4px 20px rgba(44,42,41,.03);
}
.mi-photo { display: block; overflow: hidden; width: 100%; border-radius: 14px; aspect-ratio: 1.5; background: var(--mi-soft) }
.mi-photo img { width: 100%; height: 100%; object-fit: cover; transition: transform .3s ease-out }
.mi-albums { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 30px 16px }
.mi-albums .mi-photo { aspect-ratio: 4/5; display: grid; place-items: center }
.mi-empty { padding-block: 56px; text-align: center; color: var(--mi-muted) }
.mi-empty button { color: var(--mi-ink); padding: 16px; text-decoration: underline; text-underline-offset: 6px }
.mi-fab {
  position: absolute; right: var(--mi-gutter); bottom: calc(var(--mi-bottom) + 18px);
  display: grid; place-items: center; width: 52px; aspect-ratio: 1; border-radius: 50%;
  color: white; background: var(--mi-accent); box-shadow: 0 5px 16px #95644329;
}
.mi-nav {
  position: absolute; inset: auto 0 0; height: var(--mi-bottom);
  display: grid; grid-template-columns: repeat(4,1fr);
  padding: 0 8px env(safe-area-inset-bottom, 0px);
  background: color-mix(in srgb, var(--mi-bg) 80%, transparent);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  border-top: 1px solid var(--mi-line); color: var(--mi-muted);
}
.mi-nav button { display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 4px; font-size: 11px; line-height: 1.5 }
.mi-nav button::after { content: ''; width: 4px; height: 4px; border-radius: 50%; background: currentColor; opacity: 0; transition: opacity .3s ease-out }
.mi-nav button[aria-current] { color: var(--mi-accent) }
.mi-nav button[aria-current]::after { opacity: 1 }
.mi-sheet {
  position: fixed; inset: 0; margin: auto; padding: 0; color: var(--mi-ink);
  background-color: var(--mi-paper); width: min(394px, 92vw); max-width: none; max-height: 90dvh;
  overflow: auto; overscroll-behavior: contain; scrollbar-width: thin; border-radius: 22px;
  border: 1px solid var(--mi-line); box-shadow: 0 12px 40px #2c2a290a;
}
.mi-sheet > div { padding: clamp(20px, 6vw, 26px) }
.mi-sheet:has(form) { scroll-padding-bottom: 88px }
.mi-submit { position: sticky; bottom: 0; padding-block: 12px 16px; margin-block: -12px -16px; background: var(--mi-paper) }
.mi-sheet::backdrop { background: #27231f52; backdrop-filter: blur(5px) }
.mi-lightbox { width: min(760px, 96vw) }
.mi-input {
  display: block; min-width: 0; max-width: 100%; width: 100%; min-height: 46px; border-radius: 12px;
  padding: 9px 13px; background: var(--mi-bg); color: var(--mi-ink); font-size: 16px;
  border: 1px solid var(--mi-line); line-height: 1.7; resize: vertical; text-align: left;
}
.mi-input::placeholder { color: var(--mi-muted) }
.mi-picker {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
  width: 100%; min-height: 80px; background: var(--mi-bg); color: var(--mi-muted);
  font-size: 13px; padding: 14px; border-radius: 14px;
}
.mi-picker img { border-radius: 10px }
.mi-action, .mi-primary, .mi-tag {
  display: inline-flex; align-items: center; justify-content: center; gap: 4px;
  padding: 8px 14px; border-radius: 99px; min-height: 40px; background: var(--mi-soft);
}
.mi-tag { min-height: 34px; padding: 5px 12px; font-size: 13px }
.mi-tag[aria-pressed=true] { box-shadow: inset 0 0 0 1px var(--mi-accent) }
.mi-primary { background: var(--mi-accent); color: #2C2A29; min-height: 46px }
.mi-error { color: light-dark(#93482d,#eab99e); font-size: 13px }
.mi-enter, .mi-sheet[open] { animation: mi-appear .3s ease-out }
@keyframes mi-appear { from { opacity: 0; transform: translateY(6px) } }
@container (width < 360px) {
  .mi-avatar { width: 46px }
  .mi-companion { gap: 8px }
  .mi-stats { gap: 13px }
  .mi-stats strong { font-size: 22px }
  .mi-tabs { gap: 11px; font-size: 13px }
  .mi-subtitle { font-size: 12px }
  .mi-card .mi-companion { flex-wrap: wrap }
  .mi-card .mi-stats { width: 100%; justify-content: space-evenly; margin-top: 10px }
}
@container (width < 310px) {
  .mi-subtitle { display: none }
  .mi-companion { flex-wrap: wrap }
  .mi-stats { width: 100%; order: 2; justify-content: space-evenly; margin-top: 10px }
  .mi-albums { grid-template-columns: minmax(0, 1fr) }
}
@container (height < 625px) {
  .mi-nav, .mi-fab, .mi-scroll { --mi-bottom: calc(64px + env(safe-area-inset-bottom, 0px)) }
  .mi-scroll { padding-top: calc(16px + env(safe-area-inset-top, 0px)) }
  .mi-heading { margin-bottom: 20px }
  .mi-avatar { width: 48px }
  .mi-tabs { margin-block: 16px 14px }
  .mi-entry .mi-photo { aspect-ratio: 1.85 }
  .mi-fab { width: 46px; bottom: calc(var(--mi-bottom) + 12px) }
}
@media (hover: hover) {
  .mi-photo:hover img { transform: scale(1.025) }
  .mi-icon:enabled:hover, .mi-nav button:enabled:hover, .mi-tabs button:hover { color: var(--mi-accent) }
  .mi-primary:enabled:hover, .mi-fab:hover { opacity: .9 }
}
@media (prefers-reduced-motion: reduce) {
  .mi-app *, .mi-app *::before, .mi-app *::after { animation: none !important; transition: none !important }
}
`
