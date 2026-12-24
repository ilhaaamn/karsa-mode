import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// A saved task must never fetch tracking images or execute embedded HTML.
export function SpecDocument({source}: {source: string}) {
  return <div className="spec-document">
    <Markdown remarkPlugins={[remarkGfm]} components={{
      img: ({alt}) => <span>{alt || '[image]'}</span>,
      a: ({href, children}) => href && /^https?:\/\//i.test(href)
        ? <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
        : <span>{children}</span>,
      table: ({children}) => <div className="spec-table" tabIndex={0}
        role="region" aria-label="Specification table"><table>{children}</table></div>,
    }}>{source}</Markdown>
  </div>
}
