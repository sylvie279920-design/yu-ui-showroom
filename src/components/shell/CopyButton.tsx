import { useEffect, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'

export default function CopyButton({ source }: { source: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const dialog = useRef<HTMLDialogElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function showSuccess() {
    window.clearTimeout(timer.current)
    setCopied(true)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      showSuccess()
    } catch {
      if (!field.current) return
      field.current.value = source
      dialog.current?.showModal()
      field.current.select()
    }
  }

  return (
    <>
      <button
        type="button"
        className="flex h-9.5 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-3.5 text-[13px] font-medium text-on-primary shadow-(--shadow-button) hover:opacity-90 active:scale-[0.98] sm:min-w-27"
        onClick={copy}
        aria-live="polite"
      >
        {copied ? <Check size={16} /> : <Copy size={15} />}
        {copied ? '已复制' : '复制代码'}
      </button>
      <dialog ref={dialog} className="w-lg max-w-[90vw] p-5" aria-labelledby="copy-title">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold" id="copy-title">
            浏览器未允许直接复制，请手动复制源码
          </h2>
          <button className="icon-button" aria-label="关闭" onClick={() => dialog.current?.close()}>
            <X size={17} />
          </button>
        </div>
        <textarea
          className="h-52 w-full rounded-md bg-page p-3 font-mono text-xs"
          ref={field}
          readOnly
          aria-label="组件源码"
          onFocus={(event) => event.currentTarget.select()}
        />
      </dialog>
    </>
  )
}
