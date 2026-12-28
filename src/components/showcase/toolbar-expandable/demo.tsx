import ToolbarExpandable from './index'

export default function ToolbarExpandableDemo() {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        maxWidth: '100%',
        // Keep room above the buttons, including on short screens.
        paddingBlockStart: 'clamp(10.5rem, 24dvh, 12rem)',
      }}
    >
      <ToolbarExpandable label="图标工具栏" size="min(1rem, 4.8vw)" />
    </div>
  )
}
