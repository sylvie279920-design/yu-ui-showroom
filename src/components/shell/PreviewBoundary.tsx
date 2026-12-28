import { Component, type PropsWithChildren } from 'react'

// Keep navigation and the raw source available if a new demo fails to render.
export default class PreviewBoundary extends Component<PropsWithChildren> {
  state = { error: '' }

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error && error.message ? error.message : '组件渲染异常' }
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div role="alert" className="max-w-full space-y-3 rounded-lg border border-line bg-surface p-6">
        <p className="font-medium">组件预览失败</p>
        <p className="font-mono text-xs wrap-anywhere text-secondary">{this.state.error}</p>
        <p className="text-[13px] text-muted">可切换到 Code 查看源码，修复后点击「重置预览」。</p>
      </div>
    )
  }
}
