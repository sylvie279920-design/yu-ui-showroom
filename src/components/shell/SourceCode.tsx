import { Highlight, type PrismTheme } from 'prism-react-renderer'

const palette: PrismTheme = {
  plain: { color: 'var(--secondary)' },
  styles: [
    { types: ['comment', 'prolog'], style: { color: 'var(--muted)', fontStyle: 'italic' } },
    { types: ['keyword', 'operator'], style: { color: 'var(--syntax-keyword)' } },
    { types: ['number', 'boolean', 'class-name', 'attr-name'], style: { color: 'var(--syntax-value)' } },
    { types: ['tag', 'function'], style: { color: 'var(--syntax-function)' } },
    { types: ['property', 'constant'], style: { color: 'var(--syntax-property)' } },
    { types: ['string', 'attr-value'], style: { color: 'var(--syntax-string)' } },
  ],
}

export default function SourceCode({ source, wrap }: { source: string; wrap: boolean }) {
  return (
    <Highlight code={source.trimEnd()} language="tsx" theme={palette}>
      {({ tokens, getLineProps, getTokenProps, style }) => (
        <pre
          className={`code-lines min-w-full p-4 font-mono text-[13px] leading-6 sm:p-5 ${wrap ? 'whitespace-pre-wrap wrap-anywhere' : 'w-max'}`}
          style={style}
        >
          <code>
            {tokens.map((line, i) => (
              <span key={i} {...getLineProps({ line })}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
              </span>
            ))}
          </code>
        </pre>
      )}
    </Highlight>
  )
}
