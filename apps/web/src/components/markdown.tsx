import ReactMarkdown, { type Components } from 'react-markdown'

const components: Components = {
  a: ({ node: _node, ...props }) => <a {...props} />,
  // Body headings sit below the page h1.
  h1: ({ node: _node, ...props }) => <h2 {...props} />,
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
