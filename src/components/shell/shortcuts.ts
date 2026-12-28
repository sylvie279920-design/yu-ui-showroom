export const searchKey = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

export const keyBindings = [
  ['搜索组件', [searchKey, '/']],
  ['打开首个搜索结果', ['Enter']],
  ['切换已聚焦的标签页', ['←', '→']],
  ['清空搜索或退出全屏', ['Esc']],
  ['查看快捷键', ['?']],
] as const
