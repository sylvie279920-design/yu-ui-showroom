# UI Showroom

个人 UI 组件样板间。使用 React、TypeScript、Vite、Tailwind CSS、lucide-react 和 framer-motion。开发前先读 [AGENTS.md](./AGENTS.md)。

## 线上预览

[打开样板间](https://sylvie279920-design.github.io/yu-ui-showroom/) · [查看部署记录](https://github.com/sylvie279920-design/yu-ui-showroom/actions/workflows/pages.yml)

每次推送到 `main` 都会触发 [GitHub Actions 工作流](.github/workflows/pages.yml)。工作流根据 Pages 的站点路径构建项目，构建成功后仅发布 `dist/`。需要重新发布时，可在工作流页面选择 `Run workflow` 并指定 `main` 分支。

## 咪咪记

[打开移动应用](https://sylvie279920-design.github.io/yu-ui-showroom/mimi-ji/) · [查看组件和源码](https://sylvie279920-design.github.io/yu-ui-showroom/#mimi-ji) · [打开单文件版](https://sylvie279920-design.github.io/yu-ui-showroom/mimi-ji/offline.html)

**离线预览**可在样板间点击「下载离线版」，然后用浏览器打开下载的 HTML。运行 `npm run build` 也会生成 `dist/mimi-ji/offline.html`，内含程序、样式和示例照片，可单独复制使用。构建后也可直接双击项目中的 `mimi-ji/index.html`，它会读取同目录的 `preview.js`。离线文件与线上站点的本地记录相互独立。

运行 `npm run dev` 后访问 [本地独立页面](http://localhost:5173/mimi-ji/)。首页可写图文日记，按标签、日历或搜索筛选。健康记录里展开「体重历史」可修改当天称重。点里程碑照片查看大图，点标题编辑。

首次打开会生成橘猫年糕的示例记录。独立页面和样板间在同一浏览器、同一来源下共享 `localStorage` 中的 `mimi-ji.journal.v1`。上传照片在浏览器内压缩，数据不会上传。清除网站数据会删除记录，存储空间不足时请先保留原图和草稿。

复制 [咪咪记组件](src/components/showcase/mimi-ji/index.tsx) 到其他 React 项目需 Tailwind CSS 4、`lucide-react` 和 `recharts`。可选引入 `@fontsource/noto-serif-sc/500.css`。默认示例图来自项目静态站点，也可以复制 [示例照片](public/mimi-ji/) 并通过 `photoBase` 指定以斜杠结尾的目录地址。

## 本地预览

项目已安装依赖时，直接运行 `npm run dev`。首次在另一台机器上使用时，先运行 `npm ci`。本项目使用的 Vite 版本支持 Node.js 20.19+（20.x）或 22.12 及以上。

默认地址为 [http://localhost:5173/](http://localhost:5173/)。端口占用时以 Vite 输出的 Local 地址为准。可直接打开 [Glow Card](http://localhost:5173/#glow-card) 或 [Magnetic Button](http://localhost:5173/#magnetic-button)。

- 侧栏按分类展示组件，支持搜索英文名、中文别名、标签、说明和 ID。按 `⌘ K`、`Ctrl K` 或 `/` 聚焦搜索，按 `Enter` 打开首个结果。按 `?` 查看快捷键。
- 默认使用暗色主题和点阵画布。顶部可切换亮暗主题及纯色、网格、点阵背景。浏览器允许本地存储时会保留偏好。
- Preview 页可重置预览、放大画布。Code 页可切换自动换行。两页均可复制当前组件的完整 `index.tsx`。
- 如果浏览器拒绝剪贴板写入，弹窗会选中完整源码，按 `⌘ C` 或 `Ctrl C` 即可复制。

## 复用示例组件

在 React + TypeScript 项目中安装 `npm install lucide-react framer-motion`。将复制的代码分别保存为 `GlowCard.tsx` 和 `MagneticButton.tsx`，按默认导出引入。两个示例的样式随源码一起复制，无须引入样板间的 CSS 或注册表。

```tsx
import { Star } from 'lucide-react'
import GlowCard from './GlowCard'
import MagneticButton from './MagneticButton'

export default function Example() {
  return (
    <section style={{ colorScheme: 'dark' }}>
      <GlowCard width="24rem" items={[{ title: '星光', icon: Star, hue: 20 }]} />
      <MagneticButton label="试试看" strength={0.25} onClick={() => console.log('clicked')} />
    </section>
  )
}
```

两个示例使用 CSS `light-dark()`，跟随父级的 `color-scheme`。可分别指定 `light` 或 `dark`，也可用 `light dark` 跟随操作系统。省略 Props 即可还原预览中的默认内容。卡片提供多个条目时会显示切换箭头。

## 新增组件

1. 在 `src/components/showcase/<component-name>/` 下创建两个文件。用 `index.tsx` 默认导出可独立复制的组件，文本、图标、尺寸由带默认值的 Props 控制。用 `demo.tsx` 默认导出无必填参数的预览用例。
2. 在 [src/registry.ts](./src/registry.ts) 导入源码并添加注册项。目录和唯一的 `id` 采用相同的短横线命名。下面以 `status-badge` 为例。

```ts
import statusBadgeSource from './components/showcase/status-badge/index.tsx?raw'
```

将以下对象加入已有的 `registry` 数组。可选的 `Icon` 使用 lucide-react 图标，`aliases` 用于补充搜索词。

```ts
{
  id: 'status-badge',
  name: 'Status Badge',
  category: '标签',
  aliases: ['状态标签'],
  tags: ['状态'],
  notes: '展示带有状态指示点的标签。',
  Component: lazy(() => import('./components/showcase/status-badge/demo')),
  source: statusBadgeSource,
},
```

3. 侧栏分组、搜索、面包屑、预览与源码都会读取注册表。新增组件时保持 `src/App.tsx` 和 `src/components/shell/` 不变。全局颜色、圆角、阴影定义在 [src/styles/tokens.css](./src/styles/tokens.css)。
4. 逐一检查亮色、暗色、窄屏、键盘交互及复制后的独立运行。每次新增或修改组件都要执行 `npm run build`，同时可执行 `npm run lint`。构建产物在 `dist/`，用 `npm run preview` 在本地验证。
