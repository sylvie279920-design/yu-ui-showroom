import { readFile, writeFile } from 'node:fs/promises'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { build } from 'vite'

// Build one classic script, with no module requests, remote assets or web fonts.
// The standalone file can be copied anywhere. The source index uses the same JS.
const result = await build({
  configFile: false,
  publicDir: false,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [react(), tailwindcss()],
  build: {
    lib: { entry: 'src/mimi-ji-offline.tsx', formats: ['iife'], name: 'MimiJi' },
    write: false,
    minify: true,
  },
})
const output = [result].flat().flatMap(bundle => bundle.output)
const js = output.find(asset => asset.type === 'chunk' && asset.isEntry)
const css = output.find(asset => asset.fileName.endsWith('.css'))
if (!js || !css || output.length !== 2 || js.imports.length || js.dynamicImports.length) {
  throw new Error('咪咪记离线版仍依赖外部资源，请检查构建输出。')
}
if (js.code.includes('process.env') || !js.code.includes('data:image/jpeg;base64,')) {
  throw new Error('咪咪记离线版缺少浏览器运行环境或内置照片。')
}

const script = `const sheet = document.createElement('style');
sheet.textContent = ${JSON.stringify(css.source)};
document.head.append(sheet);
${js.code}`
const template = await readFile('mimi-ji/index.html', 'utf8')
const placeholder = '<script src="./preview.js" defer></script>'
if (!template.includes(placeholder)) throw new Error('未找到咪咪记本地入口。')
const standalone = template.replace(placeholder, () =>
  `<script>${script.replace(/<\/script/gi, '<\\/script')}</script>`,
)
await writeFile('mimi-ji/preview.js', script)
await writeFile('dist/mimi-ji/offline.html', standalone)
console.log('咪咪记离线版已生成，独立文件位于 dist/mimi-ji/offline.html')
