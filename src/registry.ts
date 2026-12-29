import { lazy, type ComponentType } from 'react'
import {
  BadgeCheck,
  BookOpen,
  Heart,
  Image as ImageIcon,
  Layers2,
  MousePointerClick,
  PanelsTopLeft,
  Sparkles,
  Type,
  Waypoints,
  type LucideIcon,
} from 'lucide-react'
import glowCardSource from './components/showcase/glow-card/index.tsx?raw'
import magneticButtonSource from './components/showcase/magnetic-button/index.tsx?raw'
import particleButtonSource from './components/showcase/particle-button/index.tsx?raw'
import animatedBadgeSource from './components/showcase/animated-badge/index.tsx?raw'
import toolbarExpandableSource from './components/showcase/toolbar-expandable/index.tsx?raw'
import toolbarDynamicSource from './components/showcase/toolbar-dynamic/index.tsx?raw'
import animatedBeamSource from './components/showcase/animated-beam/index.tsx?raw'
import pixelImageSource from './components/showcase/pixel-image/index.tsx?raw'
import textShimmerSource from './components/showcase/text-shimmer/index.tsx?raw'
import mimiJiSource from './components/showcase/mimi-ji/index.tsx?raw'

export interface ShowcaseItem {
  id: string
  name: string
  category: string
  aliases?: string[]
  tags: string[]
  notes: string
  Icon?: LucideIcon
  Component: ComponentType
  source: string
}

export const registry: ShowcaseItem[] = [
  {
    id: 'glow-card',
    name: 'Glow Card',
    aliases: ['微光卡片', '玻璃卡片', 'glassmorphism'],
    category: '卡片',
    tags: ['玻璃拟态', '悬停交互'],
    notes: '边缘微光跟随指针，点击箭头切换卡片配色。',
    Icon: Layers2,
    Component: lazy(() => import('./components/showcase/glow-card/demo')),
    source: glowCardSource,
  },
  {
    id: 'magnetic-button',
    name: 'Magnetic Button',
    aliases: ['磁吸按钮', '弹簧按钮', 'spring'],
    category: '按钮',
    tags: ['磁吸效果', '弹簧动效'],
    notes: '按钮会吸向指针，按下再松开便会轻轻回弹。',
    Icon: MousePointerClick,
    Component: lazy(() => import('./components/showcase/magnetic-button/demo')),
    source: magneticButtonSource,
  },
  {
    id: 'particle-button',
    name: 'Particle Button',
    aliases: ['粒子点赞按钮', '喜欢', '爱心按钮', 'like button', 'particles'],
    category: '按钮',
    tags: ['粒子动效', '点赞反馈'],
    notes: '点击点赞，爱心回弹，粒子向上散开。再次点击可取消点赞。',
    Icon: Heart,
    Component: lazy(() => import('./components/showcase/particle-button/demo')),
    source: particleButtonSource,
  },
  {
    id: 'animated-badge',
    name: 'Animated Badge',
    aliases: ['动画徽章', '动态徽章', '状态标签', 'status badge', 'animated badge'],
    category: '徽章',
    tags: ['状态切换', '呼吸动效'],
    notes: '徽章会在六种状态间轮播。点击圆点或用左右方向键选择状态，点击播放可继续轮播。',
    Icon: BadgeCheck,
    Component: lazy(() => import('./components/showcase/animated-badge/demo')),
    source: animatedBadgeSource,
  },
  {
    id: 'toolbar-expandable',
    name: 'Toolbar Expandable',
    aliases: ['可展开工具栏', '伸缩工具栏', '展开式工具栏', 'expandable toolbar', '图标编辑器'],
    category: '工具栏',
    tags: ['动态高度', '弹簧动效'],
    notes: '点击图标向上展开面板，调整图案和配色后可导出 SVG。再次点击或按 Esc 收起。',
    Icon: PanelsTopLeft,
    Component: lazy(() => import('./components/showcase/toolbar-expandable/demo')),
    source: toolbarExpandableSource,
  },
  {
    id: 'toolbar-dynamic',
    name: 'Toolbar Dynamic',
    aliases: [
      '动态工具栏',
      '粒子工具栏',
      '动态宽度',
      '动态徽章',
      'animated badge',
      'dynamic toolbar',
      'particles',
      '点赞',
      '收藏',
    ],
    category: '工具栏',
    tags: ['状态徽章', '粒子动效'],
    notes: '点击徽章或用方向键切换状态，选中后暂停轮播。下方可切换到粒子工具栏。',
    Icon: Sparkles,
    Component: lazy(() => import('./components/showcase/toolbar-dynamic/demo')),
    source: toolbarDynamicSource,
  },
  {
    id: 'animated-beam',
    name: 'Animated Beam',
    aliases: ['动画光束', '流光连线', '光线连接', '数据流', 'Magic UI'],
    category: '动效',
    tags: ['渐变光束', '节点连线'],
    notes: '切换汇聚、分流、单向或双向，观察光束沿连线流动。可随时暂停和继续。',
    Icon: Waypoints,
    Component: lazy(() => import('./components/showcase/animated-beam/demo')),
    source: animatedBeamSource,
  },
  {
    id: 'pixel-image',
    name: 'Pixel Image',
    aliases: ['像素图片', '像素图像', '方格显现', '马赛克', '图片动效', 'Magic UI'],
    category: '动效',
    tags: ['像素显现', '灰度转彩色'],
    notes: '切换方格密度或灰度过渡，点击重播看图片逐格显现。可选本地图片，仅在浏览器中预览。',
    Icon: ImageIcon,
    Component: lazy(() => import('./components/showcase/pixel-image/demo')),
    source: pixelImageSource,
  },
  {
    id: 'text-shimmer',
    name: 'Text Shimmer',
    aliases: ['文字扫光', '文字流光', '闪光文字', '文字动效', '加载提示', 'Motion Primitives'],
    category: '动效',
    tags: ['文字扫光', '渐变高光'],
    notes: '点击文字可编辑内容。切换配色、拖动滑块调节光带宽度，或点击倍速改变扫光节奏。',
    Icon: Type,
    Component: lazy(() => import('./components/showcase/text-shimmer/demo')),
    source: textShimmerSource,
  },
  {
    id: 'mimi-ji',
    name: '咪咪记',
    aliases: ['小猫成长日记', 'Mimi Journal', '猫咪档案', '体重曲线'],
    category: '移动应用',
    tags: ['成长日记', '相册', '本地存储'],
    notes: '为小猫写日记，记录体重、健康事项和里程碑。数据保存在当前浏览器。复用需 Tailwind CSS、Lucide 和 Recharts。',
    Icon: BookOpen,
    Component: lazy(() => import('./components/showcase/mimi-ji/demo')),
    source: mimiJiSource,
  },
]
