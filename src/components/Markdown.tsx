import React from 'react'

// Lightweight markdown renderer (no deps). Supports h1/h2/h3, bold, ul, code, links, paragraphs.
export function renderMarkdown(md: string): React.ReactNode {
  const lines = md.split('\n')
  const out: React.ReactNode[] = []
  let listBuf: string[] = []
  let para: string[] = []

  const flushList = () => {
    if (listBuf.length) {
      out.push(
        <ul key={`ul-${out.length}`} className="list-disc pl-5 space-y-1 my-2 text-body text-neutral-700">
          {listBuf.map((it, i) => (
            <li key={i}>{renderInline(it)}</li>
          ))}
        </ul>,
      )
      listBuf = []
    }
  }
  const flushPara = () => {
    if (para.length) {
      out.push(
        <p key={`p-${out.length}`} className="text-body text-neutral-700 my-2 leading-relaxed">
          {renderInline(para.join(' '))}
        </p>,
      )
      para = []
    }
  }

  for (const raw of lines) {
    const line = raw
    if (line.startsWith('### ')) {
      flushList(); flushPara()
      out.push(<h3 key={`h3-${out.length}`} className="text-section font-semibold text-neutral-900 mt-4 mb-1">{renderInline(line.slice(4))}</h3>)
    } else if (line.startsWith('## ')) {
      flushList(); flushPara()
      out.push(<h2 key={`h2-${out.length}`} className="text-page-title text-neutral-900 mt-5 mb-2" style={{ fontSize: 18 }}>{renderInline(line.slice(3))}</h2>)
    } else if (line.startsWith('# ')) {
      flushList(); flushPara()
      out.push(<h1 key={`h1-${out.length}`} className="text-page-title text-neutral-900 mt-6 mb-3">{renderInline(line.slice(2))}</h1>)
    } else if (line.startsWith('- ')) {
      flushPara()
      listBuf.push(line.slice(2))
    } else if (line.trim() === '') {
      flushList(); flushPara()
    } else {
      flushList()
      para.push(line)
    }
  }
  flushList(); flushPara()
  return <>{out}</>
}

function renderInline(text: string): React.ReactNode {
  // Process: **bold**, `code`, [links](url)
  const nodes: React.ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let key = 0
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) {
      nodes.push(<strong key={key++} className="font-bold text-neutral-900">{tok.slice(2, -2)}</strong>)
    } else if (tok.startsWith('`')) {
      nodes.push(<code key={key++} className="px-1.5 py-0.5 bg-neutral-100 text-primary-700 rounded text-caption font-mono">{tok.slice(1, -1)}</code>)
    } else {
      const lm = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok)
      if (lm) {
        nodes.push(<a key={key++} href={lm[2]} className="text-primary underline" target="_blank" rel="noreferrer">{lm[1]}</a>)
      }
    }
    last = m.index + tok.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return <>{nodes}</>
}
