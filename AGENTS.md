# AGENTS.md - 个人 UI 组件样板间规范

## 项目定位
可持续扩展的个人 UI 组件样板间（React + TypeScript + Vite + Tailwind CSS + lucide-react + framer-motion）。

## 目录约定
- `src/styles/tokens.css`：全局 Design Tokens（颜色、圆角、阴影变量）。
- `src/components/showcase/<component-name>/`：每个 UI 组件独立目录，包含 `index.tsx`（组件源码）和 `demo.tsx`（预览用例）。
- `src/registry.ts`：组件注册表，统一管理所有组件的 `id`、`name`、`category`、`tags`、`notes`、`Component` 和源码字符串（使用 Vite 的 `?raw` 自动导入 `index.tsx`）。

## 开发红线
1. **不破坏外壳**：新增组件时，严禁修改样板间侧边栏、顶栏和布局代码，除非用户明确要求。
2. **双模式兼容**：所有组件必须同时兼容 Light Mode 和 Dark Mode。
3. **学精髓不硬编码**：参考外部素材时，提取配色逻辑、阴影层次、留白和动效曲线，禁止写死宽高或保留原素材无关业务文案；将文本、图标、尺寸抽离为 TypeScript Props 并提供默认值。
4. **独立可复制**：组件不能依赖样板间内部状态，确保用户在预览页点击「复制代码」后，粘贴到其他项目只需基础依赖即可运行。

## 每次改完后的自检
每次新增或修改组件后，必须运行 `npm run build` 确保无 TypeScript 和构建报错。
