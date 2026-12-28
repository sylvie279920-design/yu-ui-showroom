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

## 自动提交、部署与线上预览
每次新增或修改组件后，除非用户明确另有要求，自动执行以下步骤，无需再次询问。

1. **仅在 `npm run build` 通过后提交**。检查工作区和暂存区，只提交本次组件及其必要的配套改动，保留用户的其他改动。提交信息应说明组件名称和改动内容。
2. 核对待推送的提交后，使用 `git push origin main` **推送到 `sylvie279920-design/yu-ui-showroom` 的 `main` 分支**。若命令行无法推送，可通过已授权的 GitHub 连接器提交相同改动并同步本地 `main`。禁止强制推送或覆盖他人提交。
3. **按远端提交 SHA 跟踪部署**，找到本次 `push` 触发的 [Pages 工作流](https://github.com/sylvie279920-design/yu-ui-showroom/actions/workflows/pages.yml)，等待 `build` 和 `deploy` 均成功。
4. 部署成功后，按 `src/registry.ts` 中的组件 `id`，**在用户可见的浏览器中直接打开线上预览** `https://sylvie279920-design.github.io/yu-ui-showroom/#<id>`，例如 [Animated Badge](https://sylvie279920-design.github.io/yu-ui-showroom/#animated-badge)。逐个确认本次新增或修改的组件标题、Preview 和改动效果，保留预览标签页，并在回复中提供组件直链和部署记录。

构建、推送或部署失败时，检查原因并修复。若修改了代码，重新从构建开始。若仍受阻，说明原因和当前进度，不得将旧版本当作本次部署结果。
