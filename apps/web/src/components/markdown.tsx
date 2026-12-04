import ReactMarkdown, { type Components } from 'react-markdown'

const components: Components = {
  a: ({ node: _node, ...props }) => <a {...props} />,
  h1: ({ node: _node, ...props }) => (
    <h1 className="text-2xl font-bold" {...props} />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2
      className="my-5 text-2xl/8 font-medium tracking-tight text-gray-950 first:mt-0 last:mb-0"
      {...props}
    />
  ),
}

export default function Markdown({
  children,
}: {
  children: string | undefined
}) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>
}
