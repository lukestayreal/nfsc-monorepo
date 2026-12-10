import ReactMarkdown, { type Components } from 'react-markdown'

const components: Components = {
  a: ({ node: _node, ...props }) => <a {...props} />,
  // Body headings sit below the page h1.
  h1: ({ node: _node, ...props }) => <h2 {...props} />,
  // Alt text doubles as a caption. Spans, not <figure>: images sit inside <p>.
  img: ({ node: _node, alt, ...props }) => (
    <span className="md-figure">
      <img alt={alt ?? ''} loading="lazy" {...props} />
      {alt && <span className="md-caption">{alt}</span>}
    </span>
  ),
}

export default function Markdown({
  children,
}: {
  children: string | undefined
}) {
  return (
    <div className="markdown">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  )
}
